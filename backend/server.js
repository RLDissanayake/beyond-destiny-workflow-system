import express from "express";
import cors from "cors";
import pool from "./db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import authenticateToken from "./middleware/authMiddleware.js";
import authorizeRoles from "./middleware/roleMiddleware.js";
import clientRoutes from "./routes/clientRoutes.js";
import packageRoutes from "./routes/packageRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import addonRoutes from "./routes/addonRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import taskTypeRoutes from "./routes/taskTypeRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

const app = express();

const PORT = 3000;

app.use (cors());
app.use(express.json());

app.use ("/api/clients", clientRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/addons", addonRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/task-types", taskTypeRoutes);
app.use("/api/tasks", taskRoutes);


app.get("/api/health" ,(req,res) =>{
    res.send("Backend is WORKING");
});

app.get("/api/db-health", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
    res.json({
        message: "Database is Working",
        time: result.rows[0].now
    });
} catch (error) {
    res.status(500).json({
        message: "Databse connection failed"
    });
}
    
});

app.post ("/api/auth/login", async (req,res)=> {
    const email = req.body.email;
    const password = req.body.password;
    
    if (!email || !password){
        return res.status(400).json({
            message: "Email and Password are required"
        });
    }
    
    try{

        const result = await pool.query(
    `SELECT
        u.user_id,
        u.user_name,
        u.user_email,
        u.password_hash,
        u.is_active,
        r.role_name AS role
     FROM users u
     JOIN roles r ON u.role_id = r.role_id
     WHERE u.user_email = $1`,
    [email]
);

//console.log("Users found:", result.rows.length);
//console.log("User:", result.rows[0]);

        
        if (result.rows.length === 0 ) {
            return res.status(401).json({
                message : "Invalid email or password"

            });
    }

    

    const user = result.rows[0];

    if(!user.is_active) {
        return res.status (403).json({
            message : "User account is inactive contact admin please."
        });
    }

       const passwordMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    //console.log("Password match:", passwordMatch);

    if (!passwordMatch) {
      return res.status(401).json({
        message : "Invalid email or password"
      });
    }

    const token = jwt.sign(
        {
            user_id: user.user_id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "8h"
        }
    );

    res.json({
      message: "Login successful",
      token: token,
      user: {
        user_id: user.user_id,
        user_name: user.user_name,
        role: user.role
      }
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Server error"
    });
  }

});

app.get (
    "/api/manager-test",
    authenticateToken,
    authorizeRoles("Manager"),
    (req,res) => {
        res.json ({
            message: "Manager Access Granted"
        });
    }
);

app.get("/api/protected", authenticateToken, (req, res) => {
    res.json({
        message: "Protected route accessed",
        user: req.user
    });
});


app.listen (PORT, () => {
    console.log(`Server is running ${PORT}.`);
});

