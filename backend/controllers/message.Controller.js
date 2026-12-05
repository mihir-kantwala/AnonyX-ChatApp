import Message from '../models/Message.js';

const getMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!conversationId) {
      return res.status(400).json({
        success: false,
        message: 'conversation id required',
      });
    }

    const messages = await Message.find({ conversationId })
      .populate('sender', 'username')
      .limit(50)
      .sort({ createdAt: 1 });

    if (!messages) {
      return res.status(400).json({
        success: false,
        message: 'messages not found',
      });
    }

    if (messages.length === 0) {
      return res.status(209).json({
        success: true,
        message: 'no messages avilable',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'messages fetched',
      messages,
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

export { getMessage };
