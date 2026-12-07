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
    return jsonify(firstName=current_user.firstName, lastName=current_user.lastName, isDriver = current_user.isDriver, isManager=current_user.isManager)


#API (Queries)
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

@app.get("/api/message")
@login_required
def list():
    return jsonify(message="This is setup for backend")