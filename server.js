const express = require('express');
const mongoose = require('mongoose');
const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

mongoose.connect('mongodb://alimanzarmir12_db_user:vwt4GIbi4UAzLY2L@ac-se85vy9-shard-00-00.dl9zcyg.mongodb.net:27017,ac-se85vy9-shard-00-01.dl9zcyg.mongodb.net:27017,ac-se85vy9-shard-00-02.dl9zcyg.mongodb.net:27017/userdb?ssl=true&replicaSet=atlas-jlq3oc-shard-0&authSource=admin&retryWrites=true&w=majority')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log(err));

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

const User = mongoose.model('User', userSchema);

app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const user = new User({ name, email, password });
    await user.save();
    res.send('<h1>Signup successful! <a href="/login.html">Login</a></h1>');
  } catch (err) {
    res.send('<h1>Error: ' + err.message + '</h1>');
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email, password: password });
  if (user) {
    res.send(`<h1>Welcome ${user.name}! Your profile: Email: ${user.email}</h1>`);
  } else {
    res.send('<h1>Invalid credentials</h1>');
  }
});

app.get('/profile', async (req, res) => {
  const userId = req.query.id;
  const user = await User.findById(userId);
  if (user) {
    res.send(`<h1>Profile: ${user.name}</h1><p>Email: ${user.email}</p>`);
  } else {
    res.send('<h1>User not found</h1>');
  }
});

app.listen(3000, () => console.log('Vulnerable app running on port 3000'));