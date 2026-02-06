export const jwtConstants = (() => {
  return {
    secret: process.env.SECRET_KEY,
    getSecret: () => {
      return process.env.SECRET_KEY;
    },
  };
})();
