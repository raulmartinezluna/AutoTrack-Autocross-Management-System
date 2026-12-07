#Libraries
from flask import Flask, jsonify, request

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text
from flask_login import LoginManager, UserMixin, current_user, login_user, login_required, logout_user
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt

from datetime import date

#App & DB Initation
app = Flask(__name__)
app.secret_key = 'supercool, not needed'

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///autotrack.sqlite3"
db = SQLAlchemy(app)

#Flask-Login
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
app.secret_key = 'something something here'

bcrypt = Bcrypt(app)

#When deleting do not use the ORM use the parametrized query as transfering constraints over here is annoying.
class User(UserMixin, db.Model):

    userID = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), nullable=False, unique=True)
    passwordhash = db.Column(db.String(100), nullable=False)
    isDriver = db.Column(db.Boolean, nullable=False, server_default=text("0"))
    isManager = db.Column(db.Boolean, nullable=False, server_default=text("0"))
    firstName = db.Column(db.String(100), nullable=False)
    lastName = db.Column(db.String(100), nullable=False)
    birthday = db.Column(db.Date, nullable=False)


    def set_password(self, password):
        self.passwordhash = bcrypt.generate_password_hash(password).decode('utf-8')
        
    def check_password(self, password):
        return bcrypt.check_password_hash(self.passwordhash, password)

    def get_id(self):
        return str(self.userID)



class Car(db.Model):
    carID = db.Column(db.Integer, primary_key=True)
    licenseNumber = db.Column(db.String(30))
    model = db.Column(db.String(100))
    year = db.Column(db.Integer)
    isModified = db.Column(db.Boolean, server_default=text("0"))
    userID = db.Column(db.Integer)

class Event(db.Model):
    eventID = db.Column(db.Integer, primary_key=True)
    cost = db.Column(db.Numeric(10, 2))
    title = db.Column(db.Text)
    course = db.Column(db.Text)
    location = db.Column(db.Text)
    difficulty = db.Column(db.Text)
    date = db.Column(db.Date)
    startTime = db.Column(db.Time)
    endTime = db.Column(db.Time)
    numAttempts = db.Column(db.Integer)

class Registration(db.Model):
    registrationID = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer)
    eventID = db.Column(db.Integer)
    carID = db.Column(db.Integer)
    registrationStatus = db.Column(db.String(50))
    registrationDate = db.Column(db.Date)
    carClass = db.Column(db.Text)
    checkedIn = db.Column(db.Boolean, server_default=text("0"))

class Run(db.Model):
    runID = db.Column(db.Integer, primary_key=True)
    runTime = db.Column(db.REAL)
    notes = db.Column(db.Text)
    runNumber = db.Column(db.Integer)
    registrationID = db.Column(db.Integer)
    userID = db.Column(db.Integer)

class Penalty(db.Model):
    penaltyID = db.Column(db.Integer, primary_key=True)
    time = db.Column(db.REAL)
    description = db.Column(db.Text)

class ManagesEvent(db.Model):
    userID = db.Column(db.Integer, primary_key=True)
    eventID = db.Column(db.Integer, primary_key=True)

class RunPenalty(db.Model):
    runID = db.Column(db.Integer, primary_key=True)
    penaltyID = db.Column(db.Integer, primary_key=True)


with app.app_context():
    print(inspect(db.engine).get_table_names())

@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))

@login_manager.unauthorized_handler
def unauthorized():
    return jsonify(error="Not logged in."), 401


#Routes
@app.post("/api/signup")
def signup():
    data = request.get_json()

    exists = db.session.scalar(db.select(User).where(User.username == data['username'].strip()))
    
    if exists is not None:
        return jsonify(error='Username already exists.'), 409



    user = User(
        username = data['username'],
        firstName = data['firstName'],
        lastName = data['lastName'],
        birthday = date.fromisoformat(data['birthday']),
        isDriver= data.get('isDriver') is True,
        isManager = data.get('isManager') is True
    )

    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()

    login_user(user)

    return ''

@app.post("/api/login")
def login():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    user = db.session.scalar(db.select(User).where(User.username == username))

    print(user)
    print(username)
    print(password)
    print(user.check_password(password))

    if user is None or not user.check_password(password):
        return jsonify(error="Invalid username or password"), 401

    login_user(user)
    return jsonify(message='Logged in'), 204

@app.post('/api/logout')
@login_required
def logout():
    logout_user()
    return "", 204

#Checks whether user is logged in
@app.get("/api/checkUser")
@login_required
def checkUser():
    print(current_user.firstName)
    return jsonify(userID = current_user.userID,firstName=current_user.firstName, lastName=current_user.lastName, isDriver = current_user.isDriver, isManager=current_user.isManager)


#API (Queries)
#Events Page Related Queries

#Gets past events
@app.get("/api/getPastEvents")
@login_required
def pastEvents():
    rows = db.session.execute(text("""
        SELECT *
        FROM Event
        WHERE DATE('NOW') > date
        ORDER BY DATE DESC;
    """)).mappings().all()

    return jsonify(events=[dict(row) for row in rows])

#Gets event general statistics
@app.get("/api/generalEventStats/<int:eventID>")
@login_required
def generalEventStats(eventID):
    args = {'eventID': eventID}
    managers = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS 'Managers At Event'
        FROM ManagesEvent m
        INNER JOIN User u ON m.userID = u.userID
        WHERE m.eventID = :eventID;
    """), args).mappings().all()

    pendingApplicants = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS 'Applicant', c.year || ' ' || c.model as 'Car', r.carClass 'Class'
        FROM Registration r
        INNER JOIN User u ON u.userID = r.userID
        INNER JOIN Car c ON c.carID = r.carID
        WHERE r.eventID = :eventID AND r.registrationStatus = 'Pending';
    """), args).mappings().all()

    return jsonify(
        managers=[dict(row) for row in managers],
        pendingApplicants=[dict(row) for row in pendingApplicants]
    )



#Driver Page Related Queries

#Manager Page Related Queries

#Creates a new event
@app.post("/api/createEvent")
@login_required
def createEvent():

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    data = request.get_json()

    #Inserts the new event into the database
    newEvent = db.session.execute(text("""
        INSERT INTO Event (cost, title, course, location, difficulty, date, startTime, endTime, numAttempts)
        VALUES (:cost, :title, :course, :location, :difficulty, :date, :startTime, :endTime, :numAttempts)
    """), {
        "cost": data["cost"],
        "title": data["title"],
        "course": data["course"],
        "location": data["location"],
        "difficulty": data["difficulty"],
        "date": data["date"],
        "startTime": data.get("startTime"),
        "endTime": data.get("endTime"),
        "numAttempts": data["numAttempts"]
    })

    #Gets ID of the new event
    eventID = newEvent.lastrowid

    #Assigns the manager to the event
    db.session.execute(text("""
        INSERT INTO ManagesEvent (userID, eventID)
        VALUES (:userID, :eventID)
    """), {
        "userID": current_user.userID,
        "eventID": eventID
    })

    #Saves changes to the database
    db.session.commit()

    return jsonify(message="Event created successfully"), 201