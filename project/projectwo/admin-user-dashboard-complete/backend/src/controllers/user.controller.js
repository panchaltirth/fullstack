const s = require("../services/user.service");

exports.list = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: await s.listUsers(req.query),
    });
  } catch (e) {
    next(e);
  }
};

exports.get = async (req, res, next) => {
  try {
    const user = await s.getUserFormData(Number(req.params.id));

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const user = await s.createUser(req.body, req.files);

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const user = await s.updateUser(Number(req.params.id), req.body, req.files);

    res.json({
      success: true,
      data: user,
    });
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    await s.removeUser(Number(req.params.id));

    res.json({
      success: true,
      message: "User deleted",
    });
  } catch (e) {
    next(e);
  }
};

exports.bulk = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: {
        deleted: await s.bulkDelete(req.body.userIds),
      },
    });
  } catch (e) {
    next(e);
  }
};

exports.dashboard = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: await s.dashboard(),
    });
  } catch (e) {
    next(e);
  }
};

exports.userDashboard = async (req, res, next) => {
  try {
    const data = await s.userDashboard(req.user.id);

    return res.json({
      success: true,
      data,
    });
  } catch (e) {
    next(e);
  }
};

exports.userProfile = async (req, res, next) => {
  try {
    const data = await s.profile(req.user.id);

    return res.json({
      success: true,
      data,
    });
  } catch (e) {
    next(e);
  }
};

exports.updateUserProfile = async (req, res, next) => {
  try {
    const data = await s.updateProfile(req.user.id, req.body);

    return res.json({
      success: true,
      data,
    });
  } catch (e) {
    next(e);
  }
};

exports.viewFile = async (req, res, next) => {
  try {
    const filePath = await s.viewUserFile(
      Number(req.params.id),
      req.params.type,
      req.params.index !== undefined ? Number(req.params.index) : undefined,
    );

    return res.sendFile(filePath);
  } catch (e) {
    next(e);
  }
};

exports.deleteFile = async (req, res, next) => {
  try {
    await s.deleteUserFile(
      Number(req.params.id),
      req.params.type,
      req.params.index !== undefined ? Number(req.params.index) : undefined,
    );

    return res.json({
      success: true,
      message: "File removed successfully",
    });
  } catch (e) {
    next(e);
  }
};
