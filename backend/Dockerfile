<<<<<<< HEAD
# Use an official Node.js runtime as a parent image
FROM node:20


# Set the working directory in the container
WORKDIR /app


# Copy package.json and package-lock.json to the working directory
COPY package*.json ./
RUN npm install

# Copy the rest of the application code to the working directory
=======
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f
COPY . .

RUN npm run build

<<<<<<< HEAD
#expose the port that the backend server will run on
EXPOSE 5000


# Define the command to run the application
CMD ["npm", "start"]

=======
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist

EXPOSE 5000

CMD ["node", "dist/server.js"]
>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f
