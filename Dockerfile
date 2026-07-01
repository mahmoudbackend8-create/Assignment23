# install app

FROM node:24.11.1

# change to work dir
WORKDIR /app

# copy packageJson / app
COPY package.json .

# npm i
RUN npm install

#copy all in dir
COPY . . 

CMD ["npm", "run","test1"]