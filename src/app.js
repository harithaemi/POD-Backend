require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/database');

const app = express();

app.use(express.json());

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(cookieParser());


const authRouter = require("./routes/authRoutes");
const router = require("./routes/podRoutes");

app.get('/', (req, res) => {
    res.send('POD API is running');
});

app.use("/", authRouter);
app.use("/pod", router);


const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server is listening on port ${PORT}`);
        });
    } catch (err) {
        console.log("Server startup failed:", err.message);
    }
};

startServer();