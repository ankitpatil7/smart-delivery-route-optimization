from models import db, User, Vehicle, Driver, Delivery

def seed_data():
    """
    Seeds initial database values if they are empty
    """
    # 1. Seed Admin User
    if User.query.count() == 0:
        admin = User(
            name="System Administrator",
            email="admin@delivery.com",
            role="Admin"
        )
        admin.set_password("admin123")
        db.session.add(admin)
        print("Seeded admin user: admin@delivery.com / admin123")

    # 2. Seed Vehicles
    if Vehicle.query.count() == 0:
        vehicles_data = [
            {"vehicle_number": "NY-DEL-501", "capacity": 500.0, "fuel_efficiency": 12.5, "status": "Available"},
            {"vehicle_number": "NY-DEL-802", "capacity": 800.0, "fuel_efficiency": 8.0, "status": "Available"},
            {"vehicle_number": "NY-DEL-303", "capacity": 300.0, "fuel_efficiency": 15.0, "status": "Available"},
            {"vehicle_number": "NY-DEL-104", "capacity": 1000.0, "fuel_efficiency": 6.5, "status": "Available"},
            {"vehicle_number": "NY-DEL-605", "capacity": 600.0, "fuel_efficiency": 10.0, "status": "Available"},
        ]
        
        vehicles = []
        for v in vehicles_data:
            veh = Vehicle(
                vehicle_number=v["vehicle_number"],
                capacity=v["capacity"],
                fuel_efficiency=v["fuel_efficiency"],
                status=v["status"]
            )
            db.session.add(veh)
            vehicles.append(veh)
        db.session.flush() # Flush to get vehicle IDs
        
        # 3. Seed Drivers (paired with vehicles)
        drivers_data = [
            {"name": "John Doe", "phone": "+1 (555) 019-2831", "vehicle_id": vehicles[0].id},
            {"name": "Sarah Connor", "phone": "+1 (555) 028-4928", "vehicle_id": vehicles[1].id},
            {"name": "Mike Wheeler", "phone": "+1 (555) 012-9847", "vehicle_id": vehicles[2].id},
            {"name": "Robert Downey", "phone": "+1 (555) 077-3829", "vehicle_id": vehicles[3].id},
            {"name": "James Smith", "phone": "+1 (555) 066-1234", "vehicle_id": vehicles[4].id},
        ]
        for d in drivers_data:
            drv = Driver(
                name=d["name"],
                phone=d["phone"],
                vehicle_id=d["vehicle_id"]
            )
            db.session.add(drv)
        print("Seeded vehicles and drivers")

    # 4. Seed Deliveries
    if Delivery.query.count() == 0:
        # High/Medium/Low priority and time-windows spread
        deliveries_data = [
            {
                "customer_name": "Acme SoHo Corp",
                "address": "450 Broadway, New York, NY 10013",
                "latitude": 40.7220,
                "longitude": -74.0002,
                "priority": "High",
                "delivery_window": "09:00-12:00",
                "status": "Pending"
            },
            {
                "customer_name": "Joe's Greenwich Cafe",
                "address": "120 W 3rd St, New York, NY 10012",
                "latitude": 40.7308,
                "longitude": -73.9973,
                "priority": "Medium",
                "delivery_window": "10:00-13:00",
                "status": "Pending"
            },
            {
                "customer_name": "Empire Tech Hub",
                "address": "350 5th Ave, New York, NY 10118",
                "latitude": 40.7484,
                "longitude": -73.9857,
                "priority": "Low",
                "delivery_window": "11:00-14:00",
                "status": "Pending"
            },
            {
                "customer_name": "Wall Street FinTech",
                "address": "14 Wall St, New York, NY 10005",
                "latitude": 40.7075,
                "longitude": -74.0112,
                "priority": "High",
                "delivery_window": "09:00-11:00",
                "status": "Pending"
            },
            {
                "customer_name": "Times Square Retail",
                "address": "1500 Broadway, New York, NY 10036",
                "latitude": 40.7580,
                "longitude": -73.9855,
                "priority": "Medium",
                "delivery_window": "13:00-16:00",
                "status": "Pending"
            },
            {
                "customer_name": "Central Park Boathouse",
                "address": "E 72nd St, New York, NY 10021",
                "latitude": 40.7750,
                "longitude": -73.9690,
                "priority": "Low",
                "delivery_window": "14:00-17:00",
                "status": "Pending"
            },
            {
                "customer_name": "Trinity Church Admin",
                "address": "74 Trinity Pl, New York, NY 10006",
                "latitude": 40.7081,
                "longitude": -74.0125,
                "priority": "Medium",
                "delivery_window": "09:00-12:00",
                "status": "Pending"
            },
            {
                "customer_name": "Chelsea Market Logistics",
                "address": "75 9th Ave, New York, NY 10011",
                "latitude": 40.7420,
                "longitude": -74.0060,
                "priority": "High",
                "delivery_window": "12:00-15:00",
                "status": "Pending"
            },
            {
                "customer_name": "Chinatown Dim Sum Co",
                "address": "18 Mott St, New York, NY 10013",
                "latitude": 40.7135,
                "longitude": -73.9982,
                "priority": "Low",
                "delivery_window": "10:00-13:00",
                "status": "Pending"
            },
            {
                "customer_name": "Grand Central Parcel",
                "address": "89 E 42nd St, New York, NY 10017",
                "latitude": 40.7527,
                "longitude": -73.9772,
                "priority": "Medium",
                "delivery_window": "11:00-14:00",
                "status": "Pending"
            },
            {
                "customer_name": "East Village Gallery",
                "address": "215 E Houston St, New York, NY 10002",
                "latitude": 40.7220,
                "longitude": -73.9890,
                "priority": "High",
                "delivery_window": "13:00-16:00",
                "status": "Pending"
            },
            {
                "customer_name": "Gramercy Book Club",
                "address": "36 Gramercy Park E, New York, NY 10003",
                "latitude": 40.7375,
                "longitude": -73.9840,
                "priority": "Medium",
                "delivery_window": "14:00-17:00",
                "status": "Pending"
            }
        ]
        
        for d in deliveries_data:
            deliv = Delivery(
                customer_name=d["customer_name"],
                address=d["address"],
                latitude=d["latitude"],
                longitude=d["longitude"],
                priority=d["priority"],
                delivery_window=d["delivery_window"],
                status=d["status"]
            )
            db.session.add(deliv)
        print("Seeded delivery locations")
        
    db.session.commit()
