const indexR = require("./index");
const usersR = require("./users"); 
const postsR = require("./posts"); 
const toysR = require("./toys");


exports.routesInit = (app) => {
  app.use("/",indexR);
  app.use("/users",usersR);
  app.use("/posts",postsR);
  app.use("/toys",toysR);
}


