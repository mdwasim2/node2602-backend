const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const options = {
  name: "ecommerce.sid",
  secret: process.env.SESSION_SECRET || "development-only-session-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 1000 * 60 * 60 * 24,
  },
};

if (process.env.MONGO_URI) {
  options.store = MongoStore.create({
    mongoUrl: process.env.MONGO_URI,
    collectionName: "sessions",
    ttl: 60 * 60 * 24,
  });
}

const sessionConfig = session(options);

module.exports = sessionConfig;