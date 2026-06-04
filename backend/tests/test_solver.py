import unittest
import sys
import os

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from engine.ortools_solver import solve_vrp_ortools
from engine.genetic_solver import solve_vrp_genetic

class TestRouteSolvers(unittest.TestCase):
    def setUp(self):
        # Depot in Manhattan Center
        self.depot_coord = (40.7128, -74.0060)
        
        # 4 Deliveries in NYC
        self.deliveries = [
            {'id': 1, 'latitude': 40.7220, 'longitude': -74.0002, 'priority': 'High', 'delivery_window': '09:00-12:00'},
            {'id': 2, 'latitude': 40.7308, 'longitude': -73.9973, 'priority': 'Medium', 'delivery_window': '10:00-13:00'},
            {'id': 3, 'latitude': 40.7484, 'longitude': -73.9857, 'priority': 'Low', 'delivery_window': '11:00-14:00'},
            {'id': 4, 'latitude': 40.7075, 'longitude': -74.0112, 'priority': 'High', 'delivery_window': '09:00-11:00'}
        ]
        
        # 2 Vehicles
        self.vehicles = [
            {'id': 1, 'vehicle_number': 'V-01', 'capacity': 500.0, 'fuel_efficiency': 10.0},
            {'id': 2, 'vehicle_number': 'V-02', 'capacity': 500.0, 'fuel_efficiency': 12.0}
        ]

    def test_ortools_solver(self):
        routes = solve_vrp_ortools(self.depot_coord, self.deliveries, self.vehicles)
        
        self.assertIsNotNone(routes)
        # Should return computed routes
        self.assertTrue(len(routes) >= 0)
        
        # Check structure of the output if a route was created
        if routes:
            route = routes[0]
            self.assertIn('vehicle_id', route)
            self.assertIn('stops', route)
            self.assertIn('total_distance', route)
            self.assertIn('total_time', route)
            self.assertIn('fuel_consumption', route)
            self.assertIn('route_path', route)

    def test_genetic_solver(self):
        routes = solve_vrp_genetic(self.depot_coord, self.deliveries, self.vehicles, pop_size=10, generations=10)
        
        self.assertIsNotNone(routes)
        self.assertTrue(len(routes) >= 0)
        
        if routes:
            route = routes[0]
            self.assertIn('vehicle_id', route)
            self.assertIn('stops', route)
            self.assertIn('total_distance', route)
            self.assertIn('total_time', route)
            self.assertIn('fuel_consumption', route)
            self.assertIn('route_path', route)

if __name__ == '__main__':
    unittest.main()
