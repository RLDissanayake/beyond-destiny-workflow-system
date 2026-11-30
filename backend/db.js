import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

export default pool;

pool.connect((err,client,release) => {
    if(err){
        console.log("Database connection error");
    }
    else {
        console.log("Database connected succesfully");
    
    }
});

