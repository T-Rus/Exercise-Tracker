const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

//// start developping on 2025-09-05
const mongoose = require('mongoose');
const bodyParser = require('body-parser');

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch(err => console.error("MongoDB connection error:", err));

app.use(bodyParser.urlencoded({extended: false}));
////

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});





const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
});


//// start developping on 2025-09-05

// Creating models

let Exercise;

let exerciseSchema = new mongoose.Schema({
  user_id: String,
  description: String,
  duration: Number,
  date: Date
});

Exercise = mongoose.model('Exercise', exerciseSchema);

let User;

let userSchema = new mongoose.Schema({
  username: String
});

User = mongoose.model('User', userSchema);

let logSchema = new mongoose.Schema({
  username: String,
  count: Number,
});

Log = mongoose.model('Log', logSchema);


// Posting users

app.post('/api/users', function(req, res){
  const user = new User({
    username: req.body.username
  });
  user.save(function(err, data) {
    if (err) return res.json({ error: err.message });
    res.json(data);
  });
});


// Getting users

app.get('/api/users', function(req, res){
  User.find({}, function(err, data){
    if (err) return res.json({ error: err.message });
    res.json(data);
  });
});


// Posting exercises

app.post('/api/users/:_id/exercises', function(req, res){
  User.findById(req.params._id, function(err, user) {
    if (err) return res.json({ error: err.message });
    
    const log_date = req.body.date ? new Date(req.body.date) : new Date();

      const exercise = new Exercise({
          user_id: user._id,
          description: req.body.description,
          duration: req.body.duration,
          date: log_date
        });

      exercise.save(function(err, exercise_data) {
          if (err) return res.json({ error: err.message });
          res.json({
            username: user.username,
            description: exercise_data.description,
            duration: exercise_data.duration,
            date: exercise_data.date.toDateString(),
            _id: user._id
          });
        });
    

    Log.findById(user._id, function(err, log_found){
    
      if (err) return res.json({ error: err.message });

      if (!log_found) {
        const log = new Log({
                username: user.username,
                count: 1,
                _id: user._id
        });

        log.save(function(err, log_data) {
          if (err) return res.json({ error: err.message });
        });

        
      } else {
        log_found.count++;

        log_found.save(function(err, log_data) {
          if (err) return res.json({ error: err.message });
        });
      };


    });
    
  });

});


// Getting exercise logs

app.get('/api/users/:_id/logs', function(req, res){
  Log.findById(req.params._id, function(err, log_found) {
    if (err) return res.json({ error: err.message });
    

    let query = Exercise.find({user_id: req.params._id});

    if (req.query.from) {
      query = query.where('date').gte(new Date(req.query.from));
    };

    if (req.query.to) {
      query = query.where('date').lte(new Date(req.query.to));
    };

    if (req.query.limit) {
      query = query.limit(parseInt(req.query.limit));
    };
    

    query.select('description duration date -_id')
      .exec(function(err, ex_log_data) {
        if (err) return res.json({ error: err.message });
        
          res.json({
            username: log_found.username,
            count: log_found.count,
            _id: log_found._id,
            log: ex_log_data.map(ex => ({
              description: ex.description,
              duration: ex.duration,
              date: ex.date.toDateString()
            }))
          });
      });   

  });
});


////