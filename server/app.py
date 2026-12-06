from flask import Flask, jsonify

app = Flask(__name__)

#Routes


#API

@app.get("/api/message")
def list():
    return jsonify(message="This is setup for backend")