"""
DocString: app.py

Sets up flask, flask-login, and sqlalchemy (ORM) with database

Ensures that certain API routes can only be made by logged in users.

API calls are organized by what they do. Each has a function header.
"""

#Libraries
from flask import Flask, jsonify, request

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect, text, event
from sqlalchemy.exc import SQLAlchemyError
from flask_login import LoginManager, UserMixin, current_user, login_user, login_required, logout_user
from flask_jwt_extended import JWTManager
from flask_bcrypt import Bcrypt

from datetime import datetime, date
from zoneinfo import ZoneInfo


today = datetime.now(ZoneInfo("America/Los_Angeles")).date().isoformat()

#App & DB Initation
app = Flask(__name__)
app.secret_key = 'supercool, not needed'

#Configs database
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///autotrack.sqlite3"
db = SQLAlchemy(app)

#Enables foreign key constraints
with app.app_context():
    @event.listens_for(db.engine, "connect")
    def enableForeignKeys(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys = ON")
        cursor.close()

#Flask-Login
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = 'login'
app.secret_key = 'something something here'

#Ensures hashing
bcrypt = Bcrypt(app)

#Car Object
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


#Car Object
class Car(db.Model):
    carID = db.Column(db.Integer, primary_key=True)
    licenseNumber = db.Column(db.String(30))
    model = db.Column(db.String(100))
    year = db.Column(db.Integer)
    isModified = db.Column(db.Boolean, server_default=text("0"))
    userID = db.Column(db.Integer)

#Event Object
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

#Registration Object
class Registration(db.Model):
    registrationID = db.Column(db.Integer, primary_key=True)
    userID = db.Column(db.Integer)
    eventID = db.Column(db.Integer)
    carID = db.Column(db.Integer)
    registrationStatus = db.Column(db.String(50))
    registrationDate = db.Column(db.Date)
    carClass = db.Column(db.Text)
    checkedIn = db.Column(db.Boolean, server_default=text("0"))

#Run Object
class Run(db.Model):
    runID = db.Column(db.Integer, primary_key=True)
    runTime = db.Column(db.REAL)
    notes = db.Column(db.Text)
    runNumber = db.Column(db.Integer)
    registrationID = db.Column(db.Integer)
    userID = db.Column(db.Integer)

#Penalty Object
class Penalty(db.Model):
    penaltyID = db.Column(db.Integer, primary_key=True)
    time = db.Column(db.REAL)
    description = db.Column(db.Text)

#ManagedEvents Object
class ManagesEvent(db.Model):
    userID = db.Column(db.Integer, primary_key=True)
    eventID = db.Column(db.Integer, primary_key=True)

#RunPenalty Object
class RunPenalty(db.Model):
    runID = db.Column(db.Integer, primary_key=True)
    penaltyID = db.Column(db.Integer, primary_key=True)

#App context
with app.app_context():
    print(inspect(db.engine).get_table_names())

#Load User
@login_manager.user_loader
def load_user(user_id):
    return db.session.get(User, int(user_id))

#What to do if user is not supposed to be there.
@login_manager.unauthorized_handler
def unauthorized():
    return jsonify(error="Not logged in."), 401


#API Routes

#Handles Signup aka user creation.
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
    try:
        db.session.add(user)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not create user"), 500

    login_user(user)

    return ''

#Handles login
@app.post("/api/login")
def login():
    data = request.get_json()
    username = data.get("username")
    password = data.get("password")

    user = db.session.scalar(db.select(User).where(User.username == username))

    if user is None or not user.check_password(password):
        return jsonify(error="Invalid username or password"), 401

    login_user(user)
    return jsonify(message='Logged in'), 204

#Handles Logout
@app.post('/api/logout')
@login_required
def logout():
    logout_user()
    return "", 204

#Checks whether user is logged in and returns userInfo.
@app.get("/api/checkUser")
@login_required
def checkUser():
    return jsonify(userID = current_user.userID,firstName=current_user.firstName, lastName=current_user.lastName, isDriver = current_user.isDriver, isManager=current_user.isManager)


#API (Queries)

#Car Page Related Queries

#Creates Car
@app.post("/api/createCar")
@login_required
def createCar():

    data = request.get_json()

    car = Car(
        licenseNumber=data["licenseNumber"].strip(),
        model=data["model"].strip(),
        year=data["year"],
        isModified=data.get('isModified') is True,
        userID=current_user.userID,
    )

    try:
        db.session.add(car)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not create car"), 500

    return jsonify(carID=car.carID), 201

#Get user car list
@app.get("/api/myCars")
@login_required
def myCars():
    cars = Car.query.filter_by(userID=current_user.userID).all()

    return jsonify(cars = [{ "carID": car.carID, "licenseNumber": car.licenseNumber, "model": car.model, "year": car.year, "isModified": car.isModified} for car in cars])

#Deletes Cars
@app.delete("/api/myCars/<int:carID>")
@login_required
def deleteCar(carID):
    try:
        db.session.execute(text("""
            DELETE FROM Car
            WHERE carID = :carID
        """), {"carID": carID})
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete car"), 500
    
    return "", 204


#Manager Page Related Queries

#Create Penalty
@app.post("/api/createPenalty")
@login_required
def createPenalty():

    data = request.get_json()

    penalty = Penalty(
        time=data["time"],
        description=data["description"].strip()
    )

    try:
        db.session.add(penalty)
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not create penalty"), 500

    return jsonify(penaltyID=penalty.penaltyID), 201

#Get Penalties List
@app.get("/api/penalties")
@login_required
def listPenaltis():
    penalties = Penalty.query.all()

    return jsonify(penalties=[{"penaltyID": penalty.penaltyID,"time": penalty.time,"description": penalty.description,} for penalty in penalties])

#Delete Penalties
@app.delete("/api/penalties/<int:penaltyID>")
@login_required
def deletePenalty(penaltyID):
    try:
        db.session.execute(text("""
            DELETE FROM Penalty
            WHERE penaltyID = :penaltyID;
        """), {"penaltyID": penaltyID})
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete car"), 500

    return "", 204


#Events Page Related Queries

#Insert Runs & Penalties
@app.post("/api/insertRun")
@login_required
def insertRun():
    #Retrieving Data
    data = request.get_json()

    args = {
        "registrationID": data["registrationID"],
        "runTime": data["runTime"],
        "notes": data.get("notes"),
        "userID": current_user.userID,
    }

    try:
        #Insert Run
        runID = db.session.execute(text("""
            INSERT INTO Run (runTime, notes, runNumber, registrationID, userID)
            SELECT :runTime, :notes, (SELECT COALESCE(MAX(runNumber), 0) + 1 FROM Run WHERE registrationID = :registrationID), :registrationID, :userID
            Where (
                SELECT COUNT(*) 
                FROM Run AS r
                WHERE r.registrationID = :registrationID
            ) <= (
                SELECT e.numAttempts
                FROM Event as e
                INNER JOIN registration r ON e.eventID = r.eventID
                WHERE r.registrationID = :registrationID
                LIMIT 1
            )
            RETURNING runID;
        """), args).scalar()

        #Penalties Insertion

        #Retreiving data
        penalties = data.get("penalties", [])

        for penalty in penalties:
            args = {
                "runID": runID,
                "penaltyID": penalty['penaltyID']
            }
            for _ in range(penalty['count']):
                db.session.execute(text("""
                    INSERT INTO RunPenalty (runID, penaltyID)
                    VALUES (:runID, :penaltyID);
                """), args)
        
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not register for event"), 500

    return "", 201



#Check Events for ManageEvents
@app.get("/api/managedEvents")
@login_required
def managedEvents():
    if not current_user.isManager:
        return jsonify(error="Managers only."), 403
    result = db.session.execute(text("""
        SELECT eventID
        FROM ManagesEvent
        WHERE userID = :userID
    """), {"userID": current_user.userID}).scalars().all()

    return jsonify(eventIDs=result)

#Adds ManageEvents
@app.post("/api/managedEvents/<int:eventID>")
@login_required
def addManagedEvents(eventID):
    try:
        db.session.execute(text("""
            INSERT INTO ManagesEvent (userID, eventID)
            VALUES (:userID, :eventID);
        """), {"userID": current_user.userID, "eventID": eventID})
        
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not add ManagedEvent"), 500

    return "", 201

#Deletes ManageEvents 
@app.delete("/api/managedEvents/<int:eventID>")
@login_required
def deleteManagedEvents(eventID):
    try:
        db.session.execute(text("""
            DELETE FROM ManagesEvent
            WHERE userID = :userID AND eventID = :eventID;
        """), {"userID": current_user.userID, "eventID": eventID})
        
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete ManagedEvent"), 500

    return "", 201

#Registration

#List of Registered Events
@app.get("/api/registerEvents")
@login_required
def registeredEvents():
    eventIDs = db.session.execute(text("""
        SELECT eventID FROM Registration WHERE userID = :userID
    """), {"userID": current_user.userID}).scalars().all()

    return jsonify(eventIDs=eventIDs)

#Register For Event
@app.post("/api/registerEvents/<int:eventID>")
@login_required
def registerEvent(eventID):
    try:
        result = db.session.execute(text("""
            INSERT INTO Registration (userID, eventID, carID, registrationStatus, registrationDate, carClass, checkedIn)
            VALUES (:userID, :eventID, :carID, 'Pending', CURRENT_DATE, :carClass, 0);
        """), {
            "userID": current_user.userID,
            "eventID": eventID,
            "carID": request.get_json().get("carID"),
            "carClass": request.get_json().get("carClass").strip()
        })

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not register for event"), 500

    return "", 201

#Delete Registration
@app.delete("/api/registerEvents/<int:eventID>")
@login_required
def unregisterEvent(eventID):
    try:
        db.session.execute(text("""
            DELETE FROM Registration
            WHERE userID = :userID AND eventID = :eventID
        """), {"userID": current_user.userID, "eventID": eventID})

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete car"), 500
    return "", 204

#Gets past events
@app.get("/api/getPastEvents")
@login_required
def pastEvents():
    rows = db.session.execute(text("""
        SELECT *
        FROM Event
        WHERE :today >= date
        ORDER BY DATE DESC;
    """), {"today": today}).mappings().all()

    return jsonify(events=[dict(row) for row in rows])

#Gets future events
@app.get("/api/getFutureEvents")
@login_required
def futureEvents():
    rows = db.session.execute(text("""
        SELECT *
        FROM Event
        WHERE :today <= date
        ORDER BY date;
    """), {"today": today}).mappings().all()

    return jsonify(events=[dict(row) for row in rows])

#Checks in users registration
@app.patch("/api/checkIn/<int:registrationID>")
def checkIn(registrationID):
    try:
        db.session.execute(text("""
            UPDATE Registration
            SET checkedIn = 1
            WHERE registrationID = :registrationID;
        """), {'registrationID': registrationID})

        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete car"), 500
    
    return "", 204


#Gets event general statistics
@app.get("/api/generalEventStats/<int:eventID>")
@login_required
def generalEventStats(eventID):
    args = {'eventID': eventID}
    #Retrieves managers for event
    managers = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS 'Managers At Event'
        FROM ManagesEvent m
        INNER JOIN User u ON m.userID = u.userID
        WHERE m.eventID = :eventID;
    """), args).mappings().all()

    #Retrieves pendingApplicants  for event
    pendingApplicants = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS 'Applicant', c.year || ' ' || c.model as 'Car', r.carClass 'Class'
        FROM Registration r
        INNER JOIN User u ON u.userID = r.userID
        INNER JOIN Car c ON c.carID = r.carID
        WHERE r.eventID = :eventID AND r.registrationStatus = 'Pending';
    """), args).mappings().all()

    #Retrieves checked in drivers  for event
    checkedInDrivers = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS "Driver Name", e.title AS "Event Title", c.model AS "Car Model", r.carClass AS "Car Class", r.checkedIn AS "Checked-In Status", (SELECT COUNT(*) FROM Run AS run WHERE run.registrationID = r.registrationID) AS "Run Count", r.registrationID as registrationID
        FROM Registration AS r INNER JOIN User AS u ON r.userID = u.userID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        INNER JOIN Car AS c ON r.carID = c.carID
        WHERE r.checkedIn = 1 AND e.eventID = :eventID;
    """), args).mappings().all()

    #Retrieves fastest raw time  for event
    fastestRawTime = db.session.execute(text("""
        SELECT e.title AS "Event Title", u.firstName || ' ' || u.lastName AS "Driver Name", c.model AS "Car Model", ru.runNumber AS "Run Number", ru.runTime AS "Raw Time"
        FROM Run AS ru INNER JOIN Registration AS r ON ru.registrationID = r.registrationID
        INNER JOIN User AS u ON r.userID = u.userID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        INNER JOIN Car AS c ON r.carID = c.carID
        WHERE e.eventID = 1
            AND ru.runTime = (
                SELECT MIN(ru2.runTime)
                FROM Run AS ru2
                INNER JOIN Registration AS r2 ON ru2.registrationID = r2.registrationID
                WHERE r2.eventID = :eventID
            );
    """), args).mappings().all()
    
    #Retrieves penalty adjusted leaderboard  for event
    penaltyAdjustLeaderboard = db.session.execute(text("""
        WITH time_cte (userID, carID, scoreTime, rawTime, penaltyTime, runNumber) AS (
            SELECT rg.userID, rg.carID, r.runTime+COALESCE(SUM(p.time), 0), r.runTime, COALESCE(SUM(p.time), 0), r.runNumber
            FROM Registration rg
            INNER JOIN Run r ON rg.registrationID = r.registrationID
            LEFT JOIN RunPenalty rp ON r.runID = rp.runID
            LEFT JOIN Penalty p on rp.penaltyID = p.penaltyID
            WHERE eventID = :eventID
            group by r.runID
        )

        SELECT DENSE_RANK() OVER (ORDER BY t.scoreTime ASC) AS 'Position', u.firstName || ' ' || u.lastName AS 'Name', c.year || ' '|| c.model AS 'Car', t.scoreTime AS 'Time', t.rawTime AS 'Raw Time', t.penaltyTime AS 'Time Deductions', t.runNumber AS 'Attempt Number'
        FROM time_cte AS t
        INNER JOIN User AS u on t.userID = u.userID
        INNER JOIN Car AS c on t.carID = c.carID
        ORDER BY t.scoreTime ASC;
    """), args).mappings().all()

    #Retrieves slow drivers for event
    slowDrivers = db.session.execute(text("""
        WITH run_cte (runID, userID, scoreTime) AS (
        SELECT r.runID, rg.userID, r.runTime + COALESCE(SUM(p.time), 0)
        FROM Run AS r
        LEFT JOIN RunPenalty rp ON r.runID = rp.runID
        LEFT JOIN Penalty p on rp.penaltyID = p.penaltyID
        INNER JOIN Registration AS rg ON rg.registrationID = r.registrationID
        WHERE rg.eventID = :eventID
        GROUP BY r.runID
        ),

        user_avg_cte (userID, avgTime) AS (
            SELECT r.userID, AVG(r.scoreTime)
            FROM run_cte AS r
            GROUP BY r.userID
        ),

        avg_cte (avgTime) AS (
            SELECT AVG(a.avgTime)
            FROM user_avg_cte AS a
        )

        Select DISTINCT u.firstName || ' ' || u.lastName AS 'Faster Then Avg'
        FROM run_cte AS a
        INNER JOIN User as u ON a.userID = u.userID
        WHERE a.scoreTime > (
            SELECT avg.avgTime
            FROM avg_cte AS avg
        );
        
    """), args).mappings().all()

    #Retrieves improved drivers  for event
    improvedDrivers = db.session.execute(text("""
                        WITH run_cte (runID, userID, scoreTime, runNum) AS (
                    SELECT r.runID, rg.userID, r.runTime + COALESCE(SUM(p.time), 0), r.runNumber
                    FROM Run AS r
                    LEFT JOIN RunPenalty rp ON r.runID = rp.runID
                    LEFT JOIN Penalty p on rp.penaltyID = p.penaltyID
                    INNER JOIN Registration AS rg ON rg.registrationID = r.registrationID
                    WHERE rg.eventID = :eventID
                    GROUP BY r.runID
                ),

                improved_cte AS (
                    SELECT r1.userID
                    FROM run_cte as r1
                    GROUP BY r1.userID
                    HAVING COUNT(*) >= 2 AND NOT EXISTS (
                        SELECT 1
                        FROM run_cte as r2
                        INNER JOIN run_cte as r3 ON r2.userID = r3.userID
                        WHERE r2.userID = r1.userID AND r2.runNum < r3.runNum AND r2.scoreTime <= r3.scoreTime
                    )
                )

                SELECT u.firstName || ' ' || u.lastName AS 'Always Improving'
                FROM improved_cte AS r
                INNER JOIN User as u ON r.userID = u.userID;
            """), args).mappings().all()
    
    #Retrieves best worst delta  for event
    bestWorst = db.session.execute(text("""
                WITH run_cte (runID, userID, scoreTime) AS (
            SELECT r.runID, rg.userID, r.runTime + COALESCE(SUM(p.time), 0)
            FROM Run AS r
            LEFT JOIN RunPenalty rp ON r.runID = rp.runID
            LEFT JOIN Penalty p on rp.penaltyID = p.penaltyID
            INNER JOIN Registration AS rg ON rg.registrationID = r.registrationID
            WHERE rg.eventID = :eventID
            GROUP BY r.runID
        ),

        min_max_cte(userID, fastest, slowest) AS (
            SELECT r.userID, MIN(r.scoreTime), MAX(r.scoreTime)
            FROM run_cte AS r
            GROUP BY r.userID
        )

        SELECT DENSE_RANK() OVER (ORDER BY ROUND(-(m.fastest - m.slowest), 3) DESC) as 'Position', u.firstName || ' ' || u.lastName AS 'Name', m.fastest AS 'Best Run', m.slowest AS 'Worst Run', ROUND(ABS((m.fastest - m.slowest)), 3) AS 'Delta'
        FROM min_max_cte m
        INNER JOIN User AS u ON m.userID = u.userID
        ORDER BY ROUND(-(m.fastest - m.slowest), 3) DESC;
    """), args).mappings().all()

    #Retrieves first and last delta for event
    firstLast = db.session.execute(text("""
                WITH run_cte (runID, userID, scoreTime, runNum) AS (
            SELECT r.runID, rg.userID, r.runTime + COALESCE(SUM(p.time), 0), r.runNumber
            FROM Run AS r
            LEFT JOIN RunPenalty rp ON r.runID = rp.runID
            LEFT JOIN Penalty p on rp.penaltyID = p.penaltyID
            INNER JOIN Registration AS rg ON rg.registrationID = r.registrationID
            WHERE rg.eventID = :eventID
            GROUP BY r.runID
        ),

        first_last(userID, first, last) AS (
            SELECT r.userID, MIN(r.runNum), MAX(r.runNum)
            FROM run_cte AS r
            GROUP BY r.userID
        )

        SELECT DENSE_RANK() OVER (ORDER BY ROUND(-(r2.scoreTime - r1.scoreTime), 3) DESC) as 'Position', u.firstName || ' ' || u.lastName AS 'Name', ROUND(ABS(r2.scoreTime - r1.scoreTime), 3) AS 'Run: Last - First'
        FROM first_last f
        INNER JOIN run_cte r1 ON r1.userID = f.userID AND f.first = r1.runNum
        INNER JOIN run_cte r2 ON r2.userID = f.userID AND f.last = r2.runNum
        INNER JOIN User AS u ON f.userID = u.userID
        ORDER BY ROUND(-(r2.scoreTime - r1.scoreTime), 3) DESC;
    """), args).mappings().all()

    args = {'eventID': eventID, 'userID': current_user.userID}

    #Retrieves personal Runs for event
    personalRun = db.session.execute(text("""

        WITH DriverRuns AS (
            SELECT e.title, u.firstName, u.lastName, ru.runNumber, ru.runTime, ru.runID
            FROM Run AS ru INNER JOIN Registration AS r ON ru.registrationID = r.registrationID
            INNER JOIN User AS u ON r.userID = u.userID
            INNER JOIN Event AS e ON r.eventID = e.eventID
            WHERE r.userID = :userID AND e.eventID = :eventID AND ru.runTime IS NOT NULL
        )
        SELECT title AS "Event Title", firstName || ' ' || lastName AS "Driver Name", runNumber AS "Run Number", runTime AS "Raw Time",ROW_NUMBER() OVER ( ORDER BY runTime ASC, runID ASC) AS "Speed Ranking"
        FROM DriverRuns
        ORDER BY "Speed Ranking";
    """), args).mappings().all()

    args = {'eventID': eventID}

    #Retrieves info on those not checked in  for event
    notCheckedIn = db.session.execute(text("""
        SELECT r.registrationID AS "Registration ID", u.firstName || ' ' || u.lastName AS "Driver Name", e.title AS "Event Title", e.date AS "Date", r.checkedIn AS "Checked-In Status"
        FROM Registration AS r INNER JOIN User AS u ON r.userID = u.userID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        WHERE r.checkedIn = 0 AND r.registrationStatus='Confirmed' AND e.eventID = :eventID;
    """), args).mappings().all()

    return jsonify(
        managers=[dict(row) for row in managers],
        pendingApplicants=[dict(row) for row in pendingApplicants],
        checkedInDrivers=[dict(row) for row in checkedInDrivers],
        fastestRawTime=[dict(row) for row in fastestRawTime],
        penaltyAdjustLeaderboard=[dict(row) for row in penaltyAdjustLeaderboard],
        slowDrivers=[dict(row) for row in slowDrivers],
        improvedDrivers=[dict(row) for row in improvedDrivers],
        bestWorst=[dict(row) for row in bestWorst],
        firstLast=[dict(row) for row in firstLast],
        personalRun=[dict(row) for row in personalRun],
        notCheckedIn=[dict(row) for row in notCheckedIn],
    )



#Driver Page Related Queries

#Gets statistics for the user (driver)
@app.get("/api/getDriverStats")
@login_required
def getDriverStats():

    #Checks if the user is a driver
    if not current_user.isDriver:
        return jsonify(error="User is not a driver"), 403

    #Counts registrations for the current driver 
    registrationCount = db.session.execute(text("""
        SELECT COUNT(r.registrationID) AS registrationCount
        FROM User AS u LEFT JOIN Registration AS r ON u.userID = r.userID
        WHERE u.isDriver = 1 AND u.userID = :userID
        GROUP BY u.userID;
    """), {
        "userID": current_user.userID
    }).scalar()

    #Gets registration history for the current driver 
    registrationHistory = db.session.execute(text("""
        SELECT u.firstName || ' ' || u.lastName AS driverName, e.title AS eventTitle, e.date, e.location, r.registrationStatus
        FROM User AS u INNER JOIN Registration AS r ON u.userID = r.userID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        WHERE u.userID = :userID AND u.isDriver = 1;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    #Gets completed runs for drivers without penalties
    penaltyFreeRuns = db.session.execute(text("""
        WITH DriverRuns AS (
            SELECT u.userID, u.firstName, u.lastName, e.eventID, e.title, ru.runID
            FROM User AS u INNER JOIN Registration AS r ON u.userID = r.userID
            INNER JOIN Event AS e ON r.eventID = e.eventID
            INNER JOIN Run AS ru ON r.registrationID = ru.registrationID
            WHERE u.isDriver = 1 AND ru.runTime IS NOT NULL
            AND u.userID = :userID
        )
        SELECT d.title AS eventTitle, d.firstName || ' ' || d.lastName AS driverName, COUNT(d.runID) AS totalRunsCompleted
        FROM DriverRuns AS d
        WHERE NOT EXISTS (
            SELECT 1
            FROM Run AS ru2 INNER JOIN Registration AS r2 ON ru2.registrationID = r2.registrationID
            INNER JOIN RunPenalty AS rp ON ru2.runID = rp.runID
            WHERE r2.userID = d.userID
        )
        GROUP BY d.eventID, d.userID, d.title, d.firstName, d.lastName;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    #Gets run attempt statistics for the current driver
    attemptStats = db.session.execute(text("""
        WITH RunCounts AS (
            SELECT r.registrationID, e.title, u.firstName, u.lastName, e.numAttempts, COUNT(ru.runID) AS runsUsed
            FROM Registration AS r INNER JOIN User AS u ON r.userID = u.userID
            INNER JOIN Event AS e ON r.eventID = e.eventID
            LEFT JOIN Run AS ru ON r.registrationID = ru.registrationID
            WHERE u.userID = :userID
            GROUP BY r.registrationID, e.title, u.firstName, u.lastName, e.numAttempts
        )
        SELECT title AS eventTitle, firstName || ' ' || lastName AS driverName, runsUsed, numAttempts AS maxAttempts,
            CASE
                WHEN runsUsed >= numAttempts THEN 'Limit Reached'
                ELSE 'Attempts Remaining'
            END AS attemptStatus
        FROM RunCounts;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    return jsonify(
        registrationCount=registrationCount,
        registrationHistory=[dict(row) for row in registrationHistory],
        penaltyFreeRuns=[dict(row) for row in penaltyFreeRuns],
        attemptStats=[dict(row) for row in attemptStats]
    )

#Manager Page Related Queries

#Creates a new event
@app.post("/api/createEvent")
@login_required
def createEvent():

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    data = request.get_json()
    try:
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
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not register for event"), 500

    return jsonify(message="Event created successfully"), 201

#Gets events managed by the current user (manager)
@app.get("/api/getManagedEvents")
@login_required
def getManagedEvents():

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    #Gets all events assigned to the manager
    rows = db.session.execute(text("""
        SELECT e.*
        FROM Event AS e
        INNER JOIN ManagesEvent AS m ON e.eventID = m.eventID
        WHERE m.userID = :userID
        ORDER BY e.date ASC;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    return jsonify(events=[dict(row) for row in rows])

#Deletes an event managed by the current user (manager)
@app.delete("/api/deleteEvent/<int:eventID>")
@login_required
def deleteEvent(eventID):

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403
    try:

        #Deletes the event if the current user manages it
        result = db.session.execute(text("""
            DELETE FROM Event
            WHERE eventID = :eventID
            AND EXISTS (
                SELECT 1
                FROM ManagesEvent
                WHERE eventID = :eventID
                AND userID = :userID
            );
        """), {
            "eventID": eventID,
            "userID": current_user.userID
        })

        #Saves changes to the database
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete event"), 500

    return "", 204

#Gets pending registrations for events managed by the current user (manager)
@app.get("/api/getPendingRegistrations")
@login_required
def getPendingRegistrations():

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    #Gets pending registrations for managed events
    rows = db.session.execute(text("""
        SELECT r.registrationID, u.firstName || ' ' || u.lastName AS person, c.year || ' ' || c.model AS car, e.title AS eventName
        FROM Registration AS r INNER JOIN User AS u ON r.userID = u.userID
        INNER JOIN Car AS c ON r.carID = c.carID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        INNER JOIN ManagesEvent AS m ON r.eventID = m.eventID
        WHERE m.userID = :userID AND r.registrationStatus = 'Pending';
    """), {
        "userID": current_user.userID
    }).mappings().all()

    return jsonify(registrations=[dict(row) for row in rows])

#Approves a pending registration for a managed event
@app.patch("/api/approveRegistration/<int:registrationID>")
@login_required
def approveRegistration(registrationID):

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    #Updates the registration status to Confirmed
    try:
        result = db.session.execute(text("""
            UPDATE Registration
            SET registrationStatus = 'Confirmed'
            WHERE registrationID = :registrationID AND registrationStatus = 'Pending'
            AND EXISTS (
                SELECT 1
                FROM ManagesEvent AS m 
                WHERE m.eventID = Registration.eventID AND m.userID = :userID
            );
        """), {
            "registrationID": registrationID,
            "userID": current_user.userID
        })

        #Saves changes to the database
        db.session.commit()
    except SQLAlchemyError:
        db.session.rollback()
        return jsonify(error="could not delete car"), 500

    return "", 204

#Gets statistics for the user (manager)
@app.get("/api/getManagerStats")
@login_required
def getManagerStats():

    #Checks if the user is a manager
    if not current_user.isManager:
        return jsonify(error="User is not a manager"), 403

    #Counts events managed by the current manager
    managedEventCount = db.session.execute(text("""
        SELECT COUNT(m.eventID) AS managedEventCount
        FROM User AS u LEFT JOIN ManagesEvent AS m ON u.userID = m.userID
        WHERE u.isManager = 1 AND u.userID = :userID
        GROUP BY u.userID;
    """), {
        "userID": current_user.userID
    }).scalar()

    #Gets confirmed drivers who have not checked in
    uncheckedDrivers = db.session.execute(text("""
        SELECT r.registrationID, u.firstName || ' ' || u.lastName AS driverName, e.title AS eventTitle, e.date AS date, r.checkedIn
        FROM Registration AS r INNER JOIN User AS u ON r.userID = u.userID
        INNER JOIN Event AS e ON r.eventID = e.eventID
        INNER JOIN ManagesEvent AS m ON e.eventID = m.eventID
        WHERE r.checkedIn = 0 AND r.registrationStatus = 'Confirmed' AND m.userID = :userID;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    #Counts registered drivers for each managed event
    registrationCounts = db.session.execute(text("""
        SELECT e.eventID, e.title AS eventTitle, e.date, COUNT(r.registrationID) AS registrationCount
        FROM Event AS e LEFT JOIN Registration AS r ON e.eventID = r.eventID
        INNER JOIN ManagesEvent AS m ON e.eventID = m.eventID
        WHERE m.userID = :userID
        GROUP BY e.eventID, e.title, e.date;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    #Gets detailed statistics for each managed event 
    eventStats = db.session.execute(text("""
        WITH EventStats AS (
            SELECT e.eventID, e.title, COUNT(DISTINCT r.userID) AS driverCount, COUNT(ru.runID) AS totalRuns, MIN(ru.runTime) AS fastestTime, AVG(ru.runTime) AS averageTime, MAX(ru.runTime) AS slowestTime
            FROM Event AS e LEFT JOIN Registration AS r ON e.eventID = r.eventID
            LEFT JOIN Run AS ru ON r.registrationID = ru.registrationID AND ru.runTime IS NOT NULL
            INNER JOIN ManagesEvent AS m ON e.eventID = m.eventID
            WHERE m.userID = :userID
            GROUP BY e.eventID, e.title
        )
        SELECT eventID, title AS eventTitle, driverCount, totalRuns, fastestTime, ROUND(averageTime, 4) AS averageTime, slowestTime
        FROM EventStats;
    """), {
        "userID": current_user.userID
    }).mappings().all()

    return jsonify(
        managedEventCount=managedEventCount,
        uncheckedDrivers=[dict(row) for row in uncheckedDrivers],
        registrationCounts=[dict(row) for row in registrationCounts],
        eventStats=[dict(row) for row in eventStats]
    )