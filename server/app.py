#Libraries
from flask import Flask, jsonify

from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import inspect

#App & DB Initation
app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///autotrack.sqlite3"

db = SQLAlchemy(app)

with app.app_context():
    print(inspect(db.engine).get_table_names())

#Routes


#API

@app.get("/api/message")
def list():
    return jsonify(message="This is setup for backend")