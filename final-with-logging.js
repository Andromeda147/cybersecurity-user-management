const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const validator = require('validator');
const fs = require('fs');
const app = express();

function log(message) {
  const entry = `{"timestamp":"${new Date().toISOString()}","message":"${message}"}\n`;
  fs.appendFileSync('security.log', entry);
  console.log(message);
}

app.use(helmet());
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

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>]/g, function(m) {
    if (m === '&') return '&amp;';
    if (m === '<') return '&lt;';
    if (m === '>') return '&gt;';
    return m;
  });
}

app.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || name.length < 2) return res.send('<h1>Error: Name too short</h1>');
  if (!validator.isEmail(email)) return res.send('<h1>Error: Invalid email</h1>');
  if (!password || password.length < 6) return res.send('<h1>Error: Password too short</h1>');

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    res.send('<h1>Signup successful! <a href="/login.html">Login</a></h1>');
  } catch (err) {
    if (err.code === 11000) res.send('<h1>Email already exists</h1>');
    else res.send('<h1>Error</h1>');
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!validator.isEmail(email)) {
    log(`Failed login - invalid email: ${email}`);
    return res.send('<h1>Error: Invalid email</h1>');
  }

  const user = await User.findOne({ email: email });
  if (!user) {
    log(`Failed login - user not found: ${email}`);
    return res.send('<h1>Invalid credentials</h1>');
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    log(`Failed login - wrong password: ${email}`);
    return res.send('<h1>Invalid credentials</h1>');
  }

  log(`Successful login: ${email}`);
  const escapedName = escapeHtml(user.name);
  res.send(`<h1>Welcome ${escapedName}!</h1><p>Email: ${user.email}</p>`);
});

app.listen(3000, () => console.log('Secured app with logging running on port 3000'));