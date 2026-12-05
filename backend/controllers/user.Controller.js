import Conversation from '../models/Conversation.js';
import User from '../models/User.js';

const searchfilter = async (req, res) => {
  try {
    const { username } = req.query;

    const users = await User.find(
      {
        username: { $regex: username, $options: 'i' },
        _id: { $ne: req.user.id },
      },
      { username: 1 },
    ).limit(10);

    if (!users || users.length === 0) {
      return res.status(200).json({
        success: 'true',
        message: 'no user found',
        users: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User list fetched',
      users,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: 'server error',
      error: error.message,
    });
  }
};

export { searchfilter };
