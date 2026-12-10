const userRepository = require("../repositories/user.repository");

async function getPermissions(req, res, next) {
  try {
    const permissions = await userRepository.findAllPermissions();

    res.status(200).json({
      success: true,
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getPermissions,
};