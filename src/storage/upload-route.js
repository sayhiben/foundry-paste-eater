// Routes are logical aliases declared by the chosen adapter. They cannot select
// an absolute path, source or bucket. The empty alias uses the normal destination.
function validUploadRoute(route) {
  return typeof route === "string" && (route === "" || /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(route));
}

module.exports = {validUploadRoute};
