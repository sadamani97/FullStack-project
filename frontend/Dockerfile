<<<<<<< HEAD
# Use an official Node.js runtime as a parent image
FROM node:20 AS build


# Set the working directory in the container
WORKDIR /app


# Copy package.json and package-lock.json to the working directory
COPY package*.json ./
RUN npm install

# Copy the rest of the application code to the working directory
=======
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm install

>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f
COPY . .

RUN npm run build

<<<<<<< HEAD
#server the app with nginx
FROM nginx:alpine

#copy the build files from the previous stage to the nginx html directory
COPY --from=build /app/dist /usr/share/nginx/html

#copy the nginx configuration file to the nginx conf.d directory
COPY nginx.conf /etc/nginx/conf.d/default.conf 

#expose the port that the backend server will run on
EXPOSE 80


CMD ["nginx", "-g", "daemon off;"]
=======
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
>>>>>>> 9abbd3ec72dc85229f5400e7d25b2c8cb152827f
