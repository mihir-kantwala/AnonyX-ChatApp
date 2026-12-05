import Conversation from '../models/Conversation.js';
import User from '../models/User.js';

const createOrFindConversation = async (req, res) => {
  try {
    const { receiverId } = req.body;

    const senderId = req.user.id;

    // 1. Validate receiver
    if (!receiverId) {
      return res.status(400).json({
        message: 'Receiver ID is required',
      });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        message: 'You cannot chat with yourself',
      });
    }

    // 2. Check receiver exists
    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        message: 'Receiver not found',
      });
    }

    // 3. Find existing conversation
    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: {
        $all: [senderId, receiverId],
        $size: 2,
      },
    });

    // 4. Create if it doesn't exist
    if (!conversation) {
      conversation = await Conversation.create({
        participants: [senderId, receiverId],
        isGroup: false,
      });
    }

    const newConversation = await Conversation.findById(
      conversation._id,
    ).populate('participants', 'username');

    // 5. Return conversation
    return res.status(200).json({
      message: 'Conversation ready',
      newConversation,
    });
  } catch (error) {
    console.log(error.message);

    return res.status(500).json({
      success: false,
      message: 'server error',
      error: error.message,
    });
  }
};

const createGroupConversation = async (req, res) => {
  try {
    const { groupName, participantIds } = req.body;
    console.log(groupName, participantIds);

    if (!groupName?.trim()) {
      return res.status(400).json({
        message: 'Group name is required',
      });
    }

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({
        message: 'Select at least one member',
      });
    }

    // Add logged-in user
    const members = [...new Set([req.user.id.toString(), ...participantIds])];
    console.log(members);

    // Validate users
    const users = await User.find({
      _id: { $in: members },
    }).select('_id');
    console.log(users);

    if (users.length !== members.length) {
      return res.status(400).json({
        message: 'Invalid users found',
      });
    }

    // Create group
    const conversation = await Conversation.create({
      participants: members,
      isGroup: true,
      groupName: groupName.trim(),
      groupAdmin: req.user._id,
    });

    // Populate participants
    const newConversation = await Conversation.findById(
      conversation._id,
    ).populate('participants', 'username');

    return res.status(201).json({
      success: true,
      message: 'Group created successfully',
      newConversation,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'server error',
      error: error.message,
    });
  }
};

const getConversation = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Conversation.find({
      participants: userId,
    })
      .populate('participants', 'username')
      .populate({
        path: 'lastMessage',
        select: 'text sender createdAt',
        populate: {
          path: 'sender',
          select: 'username',
        },
      })
      .sort({ updatedAt: -1 });

    if (!conversations || conversations.length === 0) {
      return res.status(200).json({
        success: 'true',
        message: 'no conversations found',
        users: [],
      });
    }

    return res.status(200).json({
      success: true,
      conversations,
    });
  } catch (error) {
    console.log(error.message);

    return res.status(500).json({
      success: false,
      message: 'server error',
      error: error.message,
    });
  }
};

export { getConversation, createGroupConversation, createOrFindConversation };
