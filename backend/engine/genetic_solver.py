import random
import copy
from engine.dijkstra import haversine_distance, calculate_street_route
from engine.ortools_solver import get_demand_for_priority, parse_window_to_minutes

def solve_vrp_genetic(depot_coord, deliveries, vehicles, pop_size=50, generations=80, mutation_rate=0.15):
    """
    Solve VRP using a Genetic Algorithm.
    
    Parameters:
    - depot_coord: tuple (lat, lng)
    - deliveries: list of dicts
    - vehicles: list of dicts
    
    Returns:
    - list of solved routes
    """
    if not deliveries or not vehicles:
        return []

    num_deliveries = len(deliveries)
    num_vehicles = len(vehicles)
    
    # Pre-parse demands and windows
    delivery_demands = [get_demand_for_priority(d['priority']) for d in deliveries]
    delivery_windows = [parse_window_to_minutes(d.get('delivery_window', '09:00-17:00')) for d in deliveries]
    
    # 1. Chromosome Representation: a permutation of numbers 0..N-1, where N is num_deliveries.
    # The split into routes is evaluated dynamically based on capacities.
    
    def decode_chromosome(chromosome):
        """
        Splits a permutation chromosome into specific vehicle routes based on capacity constraints.
        """
        routes = [[] for _ in range(num_vehicles)]
        current_vehicle = 0
        current_load = 0
        
        for idx in chromosome:
            demand = delivery_demands[idx]
            capacity = vehicles[current_vehicle]['capacity']
            
            # If current vehicle can hold it, add. Otherwise, push to next vehicle.
            if current_load + demand <= capacity:
                routes[current_vehicle].append(idx)
                current_load += demand
            else:
                current_vehicle += 1
                if current_vehicle >= num_vehicles:
                    # Out of vehicles! Put remaining items into the last vehicle (will be penalized)
                    current_vehicle = num_vehicles - 1
                routes[current_vehicle].append(idx)
                current_load = demand
                
        return routes

    def calculate_fitness(chromosome):
        """
        Evaluate chromosome. Fitness = 1 / (total_distance + penalty)
        """
        decoded_routes = decode_chromosome(chromosome)
        total_dist = 0
        penalty = 0
        
        for vehicle_idx, route in enumerate(decoded_routes):
            if not route:
                continue
                
            capacity = vehicles[vehicle_idx]['capacity']
            load = sum(delivery_demands[idx] for idx in route)
            
            # Penalty for overloading
            if load > capacity:
                penalty += (load - capacity) * 1000 # Heavy penalty
                
            # Distance and time tracking
            prev_coord = depot_coord
            route_time = 0
            
            for idx in route:
                deliv = deliveries[idx]
                curr_coord = (deliv['latitude'], deliv['longitude'])
                dist = haversine_distance(prev_coord, curr_coord)
                total_dist += dist
                
                # Check time window violation
                travel_time = (dist / 25.0) * 60
                route_time += travel_time
                
                win_start, win_end = delivery_windows[idx]
                if route_time < win_start:
                    # Vehicle arrives early, must wait
                    route_time = win_start
                elif route_time > win_end:
                    # Late delivery penalty
                    penalty += (route_time - win_end) * 50
                    
                route_time += 10.0 # 10 mins service time
                prev_coord = curr_coord
                
            # Return to depot
            total_dist += haversine_distance(prev_coord, depot_coord)
            
            # Driver working hours penalty (max 480 mins)
            if route_time > 480:
                penalty += (route_time - 480) * 200
                
        return 1.0 / (total_dist + penalty + 0.001)

    # Generate Initial Population
    population = []
    base_chromosome = list(range(num_deliveries))
    for _ in range(pop_size):
        chrom = base_chromosome.copy()
        random.shuffle(chrom)
        population.append(chrom)

    # Evolution Loop
    for gen in range(generations):
        # Calculate fitness
        fitness_scores = [calculate_fitness(chrom) for chrom in population]
        
        # Selection: Roulette Wheel or Tournament
        # We'll use tournament selection (size 3)
        def select_parent():
            candidates = random.sample(list(zip(population, fitness_scores)), 3)
            return max(candidates, key=lambda x: x[1])[0]
            
        new_population = []
        
        # Elitism: keep best chromosome
        best_idx = np.argmax(fitness_scores)
        new_population.append(population[best_idx].copy())
        
        # Breed new population
        while len(new_population) < pop_size:
            parent1 = select_parent()
            parent2 = select_parent()
            
            # Crossover (OX1 Order Crossover)
            if random.random() < 0.8:
                size = len(parent1)
                a, b = sorted(random.sample(range(size), 2))
                
                child1 = [-1] * size
                child1[a:b+1] = parent1[a:b+1]
                
                pointer = (b + 1) % size
                for item in parent2:
                    if item not in child1:
                        child1[pointer] = item
                        pointer = (pointer + 1) % size
            else:
                child1 = parent1.copy()
                
            # Mutation (Swap mutation)
            if random.random() < mutation_rate:
                idx1, idx2 = random.sample(range(num_deliveries), 2)
                child1[idx1], child1[idx2] = child1[idx2], child1[idx1]
                
            new_population.append(child1)
            
        population = new_population

    # Evaluate final generation to find the absolute best
    fitness_scores = [calculate_fitness(chrom) for chrom in population]
    best_idx = np.argmax(fitness_scores)
    best_chrom = population[best_idx]
    
    # 3. Decode best chromosome and build full response objects
    best_decoded = decode_chromosome(best_chrom)
    routes_output = []
    
    for vehicle_idx, route_indices in enumerate(best_decoded):
        if not route_indices:
            continue
            
        vehicle = vehicles[vehicle_idx]
        stops = [deliveries[idx] for idx in route_indices]
        
        # Build coordinates paths using Dijkstra for real road networks
        prev_coord = depot_coord
        full_path_coords = [depot_coord]
        total_dist = 0
        route_time = 0
        avg_speed_km_h = 25.0
        
        for stop in stops:
            curr_coord = (stop['latitude'], stop['longitude'])
            segment_dist = haversine_distance(prev_coord, curr_coord)
            total_dist += segment_dist
            
            travel_time = (segment_dist / avg_speed_km_h) * 60
            route_time += travel_time
            
            # Align with time window
            win_start, _ = parse_window_to_minutes(stop.get('delivery_window', '09:00-17:00'))
            if route_time < win_start:
                route_time = win_start
            route_time += 10.0 # service time
            
            # Run Dijkstra to get detailed coordinate list
            street_segment = calculate_street_route(prev_coord, curr_coord)
            if len(street_segment) > 1:
                full_path_coords.extend(street_segment[1:])
            else:
                full_path_coords.append(curr_coord)
            prev_coord = curr_coord
            
        # Add return to depot
        return_dist = haversine_distance(prev_coord, depot_coord)
        total_dist += return_dist
        route_time += (return_dist / avg_speed_km_h) * 60
        
        street_segment = calculate_street_route(prev_coord, depot_coord)
        if len(street_segment) > 1:
            full_path_coords.extend(street_segment[1:])
        else:
            full_path_coords.append(depot_coord)
            
        # Fuel calculations
        fuel_eff = vehicle.get('fuel_efficiency', 10.0)
        fuel_consumption = total_dist / fuel_eff if fuel_eff > 0 else 0.0
        
        formatted_path = [{'lat': lat, 'lng': lng} for lat, lng in full_path_coords]
        opt_score = total_dist * 0.7 + route_time * 0.3
        
        routes_output.append({
            'vehicle_id': vehicle['id'],
            'stops': stops,
            'total_distance': round(total_dist, 2),
            'total_time': round(route_time, 2),
            'fuel_consumption': round(fuel_consumption, 2),
            'optimization_score': round(opt_score, 2),
            'route_path': formatted_path
        })
        
    return routes_output
import numpy as np # Import at the bottom or top
