from flask_sqlalchemy import SQLAlchemy
import bcrypt
import json

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False)
    password = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(50), nullable=False, default='Admin')

    def set_password(self, raw_password):
        salt = bcrypt.gensalt()
        self.password = bcrypt.hashpw(raw_password.encode('utf-8'), salt).decode('utf-8')

    def check_password(self, raw_password):
        return bcrypt.checkpw(raw_password.encode('utf-8'), self.password.encode('utf-8'))

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'role': self.role
        }

class Vehicle(db.Model):
    __tablename__ = 'vehicles'
    
    id = db.Column(db.Integer, primary_key=True)
    vehicle_number = db.Column(db.String(50), unique=True, nullable=False)
    capacity = db.Column(db.Float, nullable=False)  # in kg or packages
    fuel_efficiency = db.Column(db.Float, nullable=False)  # in km per liter
    status = db.Column(db.String(50), nullable=False, default='Available')  # 'Available', 'In Transit', 'Maintenance'
    
    # Relationship to driver
    driver = db.relationship('Driver', backref='vehicle', uselist=False, lazy=True)
    routes = db.relationship('Route', backref='vehicle', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'vehicle_number': self.vehicle_number,
            'capacity': self.capacity,
            'fuel_efficiency': self.fuel_efficiency,
            'status': self.status,
            'driver': self.driver.to_dict_basic() if self.driver else None
        }

class Driver(db.Model):
    __tablename__ = 'drivers'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(50), nullable=False)
    vehicle_id = db.Column(db.Integer, db.ForeignKey('vehicles.id', ondelete='SET NULL'), unique=True, nullable=True)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone,
            'vehicle_id': self.vehicle_id,
            'vehicle_number': self.vehicle.vehicle_number if self.vehicle else None
        }
        
    def to_dict_basic(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone
        }

class Delivery(db.Model):
    __tablename__ = 'deliveries'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(255), nullable=False)
    address = db.Column(db.String(255), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    priority = db.Column(db.String(50), nullable=False, default='Medium')  # 'Low', 'Medium', 'High'
    delivery_window = db.Column(db.String(100), nullable=False)  # e.g., "09:00-12:00"
    status = db.Column(db.String(50), nullable=False, default='Pending')  # 'Pending', 'Assigned', 'Delivered'

    def to_dict(self):
        return {
            'id': self.id,
            'customer_name': self.customer_name,
            'address': self.address,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'priority': self.priority,
            'delivery_window': self.delivery_window,
            'status': self.status
        }

class Route(db.Model):
    __tablename__ = 'routes'
    
    id = db.Column(db.Integer, primary_key=True)
    vehicle_id = db.Column(db.Integer, db.ForeignKey('vehicles.id', ondelete='CASCADE'), nullable=False)
    total_distance = db.Column(db.Float, nullable=False)  # in km
    total_time = db.Column(db.Float, nullable=False)      # in minutes
    fuel_consumption = db.Column(db.Float, nullable=False) # in liters
    optimization_score = db.Column(db.Float, nullable=False)
    route_path = db.Column(db.Text, nullable=False)        # JSON string of list of dicts: [{'lat': x, 'lng': y}]
    stops = db.Column(db.Text, nullable=False)             # JSON string of list of delivery dicts

    def to_dict(self):
        try:
            path_parsed = json.loads(self.route_path)
        except Exception:
            path_parsed = []
            
        try:
            stops_parsed = json.loads(self.stops)
        except Exception:
            stops_parsed = []
            
        return {
            'id': self.id,
            'vehicle_id': self.vehicle_id,
            'vehicle_number': self.vehicle.vehicle_number if self.vehicle else None,
            'driver_name': self.vehicle.driver.name if (self.vehicle and self.vehicle.driver) else "Unknown",
            'total_distance': self.total_distance,
            'total_time': self.total_time,
            'fuel_consumption': self.fuel_consumption,
            'optimization_score': self.optimization_score,
            'route_path': path_parsed,
            'stops': stops_parsed
        }
