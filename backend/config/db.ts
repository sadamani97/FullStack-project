
import "dotenv/config";
import { Sequelize } from "sequelize";
import dotenv from "dotenv";

<<<<<<< HEAD
=======
dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,  
  process.env.DB_PASSWORD as string,

  {
  host: process.env.DB_HOST as string,
  port: Number(process.env.DB_PORT),
  dialect: "mysql",
  logging: false,
  retry: {
    max: 5
  }
});
>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASS as string,
  {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
    ...(process.env.DB_SSL === "true"
      ? { dialectOptions: { ssl: { rejectUnauthorized: false } } }
      : {}),
  }
);
export default sequelize;




















// const sequelize = new Sequelize("country_project", "root", "root", {
//   host: process.env.DB_HOST || "mysql",
//   username: "root",
//   password: "root",
//   database: "country_project",
//   dialect: "mysql",
//   logging: false
// });


