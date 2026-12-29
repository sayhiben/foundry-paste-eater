module.exports = {
  ...require("./settings/schema"),
  ...require("./settings/paste-rules"),
  ...require("./settings/upload-rules"),
  ...require("./settings/recommended-defaults"),
  ...require("./settings/policy"),
  ...require("./settings/migrations"),
  ...require("./settings/register"),
};
