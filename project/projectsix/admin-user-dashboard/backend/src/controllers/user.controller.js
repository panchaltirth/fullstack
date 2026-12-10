const userService = require("../services/user.service");

async function getUsers(req, res, next) {
  try {
    const result = await userService.getUsers(req.query);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
async function getUserById(req, res, next) {
  try {
    const user = await userService.getUserFormData(
      Number(req.params.id)
    );

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

async function createUser(req, res, next) {
  try {
    const data = await userService.createUser(req.body);

    res.status(201).json({
      success: true,
      data,
      message: "User created successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function updateUser(req, res, next) {
  try {
    const userId = Number(req.params.id);

    const data = await userService.updateUser(userId, req.body);

    res.status(200).json({
      success: true,
      data,
      message: "User updated successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function deleteUser(req, res, next) {
  try {
    const userId = Number(req.params.id);

    const data = await userService.deleteUser(userId);

    res.status(200).json({
      success: true,
      data,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function bulkDeleteUsers(req, res, next) {
  try {
    const data = await userService.bulkDeleteUsers(req.body.userIds);

    res.status(200).json({
      success: true,
      data,
      message: "Users deleted successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function getDashboard(req, res, next) {
  try {
    const data = await userService.getDashboardData();

    return res.status(200).json({
      success: true,
      message: "Dashboard data fetched successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
}

async function getProfile(req, res, next) {
  try {
    const data = await userService.getProfile(req.user.id);

    res.status(200).json({
      success: true,
      data,
      message: "Profile fetched successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const data = await userService.updateOwnProfile(req.user.id, req.body);

    res.status(200).json({
      success: true,
      data,
      message: "Profile updated successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function uploadAvatar(req, res, next) {
  try {
    const data = await userService.uploadAvatar(req.user.id, req.file);

    res.status(200).json({
      success: true,
      data,
      message: "Profile image uploaded successfully",
    });
  } catch (error) {
    next(error);
  }
}

async function uploadUserAvatar(req, res, next) {
  try {
    const userId = Number(req.params.id);

    const data = await userService.uploadAvatar(userId, req.file);

    res.status(200).json({
      success: true,
      data,
      message: "User avatar uploaded successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  bulkDeleteUsers,
  getDashboard,
  getProfile,
  updateProfile,
  uploadAvatar,
  uploadUserAvatar,
};
