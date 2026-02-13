
// import express from "express";
// import session from "express-session";
// import passport from "passport";
// import "./config/googleAuth.js";

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import passport from "passport";
import { connectDB } from "./config/db.js";
import authRoutes from './routes/authRoute.js'
import templeteRoute from './routes/templateRoutes.js'
import studentRoute from './routes/studentRoutes.js'
import publicRoute from './routes/publicRoute.js'
import "./config/passport.js"


dotenv.config();

connectDB(); // connect to MongoDB

const app = express();


const allowedOrigins = [
  'http://localhost:5173'
];

app.use(cors({
  origin: function(origin, callback){
    if(!origin || allowedOrigins.includes(origin)){
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true,
  methods: ['GET','POST','PUT','DELETE','PATCH','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));


app.use(express.json());

app.use(passport.initialize());

app.get("/", (req, res) => {
  res.send("API is running...");
});

// // Routes
app.use("/api/admin", authRoutes);

app.use("/api/templete",templeteRoute);

app.use("/api/student",studentRoute);

app.use("/api/public",publicRoute);


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
console.log(process.env.GOOGLE_CLIENT_ID);


export default app;
