import numpy as np
from ortools.constraint_solver import routing_enums_pb2
from ortools.constraint_solver import pywrapcp
import json
from engine.dijkstra import haversine_distance, calculate_street_route

def parse_window_to_minutes(window_str):
    """
    Parses a time window string (e.g. "09:00-12:00") into minutes relative to shift start (09:00 = 0 mins).
    Standard shift is 9:00 AM to 5:00 PM (480 minutes total).
    """
    shift_start_hour = 9
    try:
        start_str, end_str = window_str.split('-')
        start_h, start_m = map(int, start_str.strip().split(':'))
        end_h, end_m = map(int, end_str.strip().split(':'))
        
        start_mins = (start_h - shift_start_hour) * 60 + start_m
        end_mins = (end_h - shift_start_hour) * 60 + end_m
        
        # Clamp between 0 and 480
        start_mins = max(0, min(start_mins, 480))
        end_mins = max(0, min(end_mins, 480))
        
        if start_mins >= end_mins:
            return 0, 480
        return start_mins, end_mins
    except Exception:
        return 0, 480 # Fallback: 8 hours working shift

def get_demand_for_priority(priority):
    """
    Simulate package volume/weight demands based on priority levels
    """
    if priority == 'High':
        return 80.0  # kg
    elif priority == 'Medium':
        return 50.0
    else:
        return 30.0

def solve_vrp_ortools(depot_coord, deliveries, vehicles):
    """
    Solve VRP using Google OR-Tools.
    
    Parameters:
    - depot_coord: tuple (lat, lng)
    - deliveries: list of dicts (id, latitude, longitude, priority, delivery_window)
    - vehicles: list of dicts (id, vehicle_number, capacity, fuel_efficiency)
    
    Returns:
    - list of solved routes or None if infeasible
    """
    if not deliveries or not vehicles:
        return []
        
    num_vehicles = len(vehicles)
    
    # 1. Build Location List (index 0 is Depot, 1..N are Deliveries)
    locations = [depot_coord] + [(d['latitude'], d['longitude']) for d in deliveries]
    num_locations = len(locations)
    
    # 2. Build Distance and Time Matrices
    # Speed is assumed to be 25 km/h in urban areas
    avg_speed_km_h = 25.0 
    service_time_mins = 10.0 # 10 mins spent per stop
    
    distance_matrix = np.zeros((num_locations, num_locations), dtype=int)
    time_matrix = np.zeros((num_locations, num_locations), dtype=int)
    
    for i in range(num_locations):
        for j in range(num_locations):
            if i == j:
                distance_matrix[i][j] = 0
                time_matrix[i][j] = 0
            else:
                dist = haversine_distance(locations[i], locations[j])
                # OR-Tools needs integers, so we multiply distances by 1000 (meters)
                distance_matrix[i][j] = int(dist * 1000)
                
                # Time in minutes = (distance / speed) * 60
                travel_time_mins = (dist / avg_speed_km_h) * 60
                # If we are travelling to a delivery point (j > 0), add service time
                total_stop_time = travel_time_mins + (service_time_mins if j > 0 else 0)
                time_matrix[i][j] = int(total_stop_time)
                
    # 3. Setup OR-Tools Routing Index Manager
    # We specify depot index as 0, and number of vehicles
    manager = pywrapcp.RoutingIndexManager(num_locations, num_vehicles, 0)
    routing = pywrapcp.RoutingModel(manager)
    
    # 4. Create and Register transit callbacks
    def distance_callback(from_index, to_index):
        # Returns distance between nodes in meters
        from_node = manager.IndexToNode(from_index)
        to_node = manager.IndexToNode(to_index)
        return distance_matrix[from_node][to_node]
        
    transit_distance_callback_index = routing.RegisterTransitCallback(distance_callback)
    
    # Define cost of each arc as distance
    routing.SetArcCostEvaluatorOfAllVehicles(transit_distance_callback_index)
    
    def time_callback(from_index, to_index):
        # Returns travel time in minutes
        from_node = manager.IndexToNode(from_index)
        to_node = manager.IndexToNode(to_index)
        return time_matrix[from_node][to_node]
        
    transit_time_callback_index = routing.RegisterTransitCallback(time_callback)
    
    # 5. Add Constraints
    
    # Constraint A: Maximum Route Distance (e.g., 50 km = 50000 meters)
    max_route_distance_meters = 50000
    routing.AddDistanceDimension(
        transit_distance_callback_index,
        0,  # no slack
        max_route_distance_meters,  # max distance per vehicle
        True,  # start cumul to zero
        "Distance"
    )
    
    # Constraint B: Capacities
    def demand_callback(from_index):
        from_node = manager.IndexToNode(from_index)
        if from_node == 0:
            return 0
        delivery = deliveries[from_node - 1]
        return int(get_demand_for_priority(delivery.get('priority', 'Medium')))
        
    demand_callback_index = routing.RegisterUnaryTransitCallback(demand_callback)
    
    vehicle_capacities = [int(v['capacity']) for v in vehicles]
    routing.AddDimensionWithVehicleCapacity(
        demand_callback_index,
        0,  # null capacity slack
        vehicle_capacities,  # vehicle maximum capacities
        True,  # start cumul to zero
        "Capacity"
    )
    
    # Constraint C: Time Windows and Driver Working Hours (Shift limit: 480 mins)
    max_shift_duration_mins = 480
    routing.AddDimension(
        transit_time_callback_index,
        max_shift_duration_mins,  # allow waiting time at locations
        max_shift_duration_mins,  # max time per vehicle route (driver hours)
        False,  # Don't force start at zero (vehicle can leave later if needed)
        "Time"
    )
    time_dimension = routing.GetDimensionOrDie("Time")
    
    # Add time window constraints for each delivery location
    for i, delivery in enumerate(deliveries):
        node_idx = i + 1
        index = manager.NodeToIndex(node_idx)
        start_min, end_min = parse_window_to_minutes(delivery.get('delivery_window', '09:00-17:00'))
        time_dimension.CumulVar(index).SetRange(start_min, end_min)
        
    # Instantiate route start/end window for vehicles (0 to 480 shift)
    for vehicle_id in range(num_vehicles):
        index = routing.Start(vehicle_id)
        time_dimension.CumulVar(index).SetRange(0, 480)
        
    # Allow dropping nodes if they cause infeasibility, with high penalty
    penalty = 1000000 # Large penalty
    for node in range(1, num_locations):
        routing.AddDisjunction([manager.NodeToIndex(node)], penalty)
        
    # 6. Setting First Solution Heuristics & Local Search
    search_parameters = pywrapcp.DefaultRoutingSearchParameters()
    search_parameters.first_solution_strategy = (
        routing_enums_pb2.FirstSolutionStrategy.PATH_CHEAPEST_ARC
    )
    search_parameters.local_search_metaheuristic = (
        routing_enums_pb2.LocalSearchMetaheuristic.GUIDED_LOCAL_SEARCH
    )
    # Give search time limit
    search_parameters.time_limit.seconds = 3
    
    # 7. Solve
    solution = routing.SolveWithParameters(search_parameters)
    
    # 8. Parse Solution
    routes_output = []
    
    if solution:
        for vehicle_idx in range(num_vehicles):
            vehicle = vehicles[vehicle_idx]
            index = routing.Start(vehicle_idx)
            
            total_dist_meters = 0
            total_time_mins = 0
            stops = []
            
            # Start coordinate (depot)
            prev_coord = depot_coord
            full_path_coords = [depot_coord]
            
            while not routing.IsEnd(index):
                node_idx = manager.IndexToNode(index)
                if node_idx > 0:
                    delivery = deliveries[node_idx - 1]
                    curr_coord = (delivery['latitude'], delivery['longitude'])
                    stops.append(delivery)
                    
                    # Compute actual street route using Dijkstra
                    street_segment = calculate_street_route(prev_coord, curr_coord)
                    # Extend coordinates, avoiding double-adding coordinates
                    if len(street_segment) > 1:
                        full_path_coords.extend(street_segment[1:])
                    else:
                        full_path_coords.append(curr_coord)
                        
                    prev_coord = curr_coord
                    
                previous_index = index
                index = solution.Value(routing.NextVar(index))
                
                # Cumulate values from solver
                total_dist_meters += routing.GetArcCostForVehicle(previous_index, index, vehicle_idx)
                
            # If stops were completed, return to depot
            if stops:
                # Add route back to depot
                street_segment = calculate_street_route(prev_coord, depot_coord)
                if len(street_segment) > 1:
                    full_path_coords.extend(street_segment[1:])
                else:
                    full_path_coords.append(depot_coord)
                    
                total_distance_km = total_dist_meters / 1000.0
                
                # Read time dimension cumul value at end of route
                time_var = time_dimension.CumulVar(routing.End(vehicle_idx))
                total_time_mins = solution.Value(time_var)
                
                # Calculate fuel consumption = distance / fuel_efficiency
                # Make sure we don't divide by zero
                fuel_eff = vehicle.get('fuel_efficiency', 10.0)
                fuel_consumption = total_distance_km / fuel_eff if fuel_eff > 0 else 0.0
                
                # Route Path formatted for Leaflet [{'lat': x, 'lng': y}]
                formatted_path = [{'lat': lat, 'lng': lng} for lat, lng in full_path_coords]
                
                # Basic optimization score (lower is better, combines distance and time)
                opt_score = total_distance_km * 0.7 + total_time_mins * 0.3
                
                routes_output.append({
                    'vehicle_id': vehicle['id'],
                    'stops': stops,
                    'total_distance': round(total_distance_km, 2),
                    'total_time': round(total_time_mins, 2),
                    'fuel_consumption': round(fuel_consumption, 2),
                    'optimization_score': round(opt_score, 2),
                    'route_path': formatted_path
                })
                
    return routes_output
