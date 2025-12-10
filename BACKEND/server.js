import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import cookieParser from 'cookie-parser';
import connectDB from './config/mongodb.js';

import authRouter from './routes/authRoutes.js';
import userRouter from './routes/userRoutes.js';
import productRouter from './routes/productRoutes.js';
import cartRouter from './routes/cartRoutes.js';
import connectCloudinary from './config/cloudinary.js';

const app = express();
const port = process.env.PORT || 4000;
connectCloudinary();

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(cors({ credentials: true, origin: process.env.FRONTEND_URL }));

// API Endpoints
app.get('/', (req, res) => {
    res.send("API Working");
});
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/cart', cartRouter);

// Start Server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(port, () => console.log(`Server started on PORT http://localhost:${port}`));
    } catch (error) {
        console.error("Failed to start server:", error);
    }
}

startServer();
