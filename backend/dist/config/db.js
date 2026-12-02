import "dotenv/config";
import { Sequelize } from "sequelize";
<<<<<<< HEAD
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASS, {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    dialect: 'mysql',
    logging: false,
    ...(process.env.DB_SSL === "true"
        ? { dialectOptions: { ssl: { rejectUnauthorized: false } } }
        : {}),
=======
import dotenv from "dotenv";
dotenv.config();
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: "mysql",
    logging: false,
    retry: {
        max: 5
    }
>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f
});
export default sequelize;
// const sequelize = new Sequelize("country_project", "root", "root", {
//   host: process.env.DB_HOST || "mysql",
//   username: "root",
//   password: "root",
//   database: "country_project",
//   dialect: "mysql",
//   logging: false
// });
//# sourceMappingURL=db.js.map