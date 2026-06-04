import math
import heapq

def haversine_distance(coord1, coord2):
    """
    Calculate the great-circle distance between two points on the Earth (in km)
    """
    lat1, lon1 = coord1
    lat2, lon2 = coord2
    
    R = 6371.0 # Earth radius in km
    
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    a = math.sin(delta_phi / 2.0)**2 + \
        math.cos(phi1) * math.cos(phi2) * \
        math.sin(delta_lambda / 2.0)**2
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    
    return R * c

class ManhattanGridGraph:
    def __init__(self):
        # We will build a simulated grid of Manhattan streets
        # Bounding Box: Lat 40.7000 to 40.7900, Lng -74.0200 to -73.9500
        self.nodes = {} # node_id -> (lat, lng)
        self.adjacency = {} # node_id -> list of (neighbor_id, weight)
        
        # Grid parameters
        self.lat_steps = 12
        self.lng_steps = 12
        self.min_lat, self.max_lat = 40.7000, 40.7900
        self.min_lng, self.max_lng = -74.0200, -73.9500
        
        self._build_grid()

    def _build_grid(self):
        # Create nodes
        for i in range(self.lat_steps):
            lat = self.min_lat + i * (self.max_lat - self.min_lat) / (self.lat_steps - 1)
            for j in range(self.lng_steps):
                node_id = f"node_{i}_{j}"
                lng = self.min_lng + j * (self.max_lng - self.min_lng) / (self.lng_steps - 1)
                self.nodes[node_id] = (lat, lng)
                self.adjacency[node_id] = []
                
        # Connect nodes horizontally and vertically (streets and avenues)
        for i in range(self.lat_steps):
            for j in range(self.lng_steps):
                current_id = f"node_{i}_{j}"
                current_coord = self.nodes[current_id]
                
                # Check neighbors: right, left, up, down
                neighbors = []
                if i > 0:
                    neighbors.append(f"node_{i-1}_{j}")
                if i < self.lat_steps - 1:
                    neighbors.append(f"node_{i+1}_{j}")
                if j > 0:
                    neighbors.append(f"node_{i}_{j-1}")
                if j < self.lng_steps - 1:
                    neighbors.append(f"node_{i}_{j+1}")
                    
                for nb_id in neighbors:
                    nb_coord = self.nodes[nb_id]
                    dist = haversine_distance(current_coord, nb_coord)
                    self.adjacency[current_id].append((nb_id, dist))

    def get_closest_node(self, coord):
        """
        Finds the closest graph node to a given (lat, lng) coordinate
        """
        closest_id = None
        min_dist = float('inf')
        for node_id, node_coord in self.nodes.items():
            dist = haversine_distance(coord, node_coord)
            if dist < min_dist:
                min_dist = dist
                closest_id = node_id
        return closest_id

    def dijkstra(self, start_node, end_node):
        """
        Runs Dijkstra's algorithm to find the shortest path of node IDs
        """
        distances = {node: float('inf') for node in self.nodes}
        distances[start_node] = 0
        predecessors = {node: None for node in self.nodes}
        
        pq = [(0, start_node)]
        
        while pq:
            curr_dist, curr_node = heapq.heappop(pq)
            
            if curr_node == end_node:
                break
                
            if curr_dist > distances[curr_node]:
                continue
                
            for neighbor, weight in self.adjacency[curr_node]:
                new_dist = curr_dist + weight
                if new_dist < distances[neighbor]:
                    distances[neighbor] = new_dist
                    predecessors[neighbor] = curr_node
                    heapq.heappush(pq, (new_dist, neighbor))
                    
        # Reconstruct path
        path = []
        curr = end_node
        while curr is not None:
            path.append(curr)
            curr = predecessors[curr]
        path.reverse()
        
        if path and path[0] == start_node:
            return path
        return []

    def get_route_path(self, start_coord, end_coord):
        """
        Returns a list of (lat, lng) coordinates representing the shortest street path
        """
        start_node = self.get_closest_node(start_coord)
        end_node = self.get_closest_node(end_coord)
        
        if start_node == end_node:
            return [start_coord, end_coord]
            
        node_path = self.dijkstra(start_node, end_node)
        
        if not node_path:
            return [start_coord, end_coord]
            
        # Build coordinates list
        coords_path = [start_coord]
        for node_id in node_path:
            coords_path.append(self.nodes[node_id])
        coords_path.append(end_coord)
        
        return coords_path

# Global graph instance to avoid rebuilding repeatedly
road_network = ManhattanGridGraph()

def calculate_street_route(start_coord, end_coord):
    """
    Helper function to call global graph routing
    """
    return road_network.get_route_path(start_coord, end_coord)
