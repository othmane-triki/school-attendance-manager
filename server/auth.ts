import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";

const JWT_SECRET = process.env.SESSION_SECRET || "supersecret123";

export interface DecodedUser {
    id: string;
    email: string;
    name: string;
    role: string;
}

// Extend Express Request
declare global {
    namespace Express {
        interface Request {
            user?: DecodedUser;
        }
    }
}

export const isAuthenticated = (req: any, res: Response, next: NextFunction) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({ message: "Unauthorized. Please log in." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as DecodedUser;
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ message: "Invalid token. Please log in again." });
    }
};

export const generateToken = (user: DecodedUser) => {
    return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" });
};
