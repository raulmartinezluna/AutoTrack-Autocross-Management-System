# AutoTrack-Autocross-Management-System
Project for CSE 111
Authors: Raul Martinez Luna & Fransisco Arreola

[Check Point 1 Material](https://github.com/raulmartinezluna/AutoTrack-Autocross-Management-System/wiki/CheckPoint-1)

Checkpoint 2: Can run the Checkpoint2-script.sql file by running test/test.sh in terminal.

Checkpoint 3: 

TO RUN APPLICATION

Initially (Assuming at repo head):
Open up a code space

In one terminal run:

cd server

python -m venv .venv

source .venv/bin/activate

python -m pip install -r requirements.txt

python -m flask --app app run --debug


Split the terminal and in the new terminal run:

cd AutoTrack

npm install

npm run dev


Once that initial setup is complete (Assuming at repo head):

In one terminal run:

cd server

python -m flask --app app run --debug

Split the terminal and in the new terminal run:

cd AutoTrack

npm run dev

