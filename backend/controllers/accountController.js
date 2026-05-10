const User = require('../models/User');

exports.getUserDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching user details' });
  }
};

exports.updateUserDetails = async (req, res) => {
  try {
    const { name, email, address, phone, paymentMethod, shippingAddress } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.name = name || user.name;
    user.email = email || user.email;
    user.address = address || user.address;
    user.phone = phone || user.phone;
    user.paymentMethod = paymentMethod || user.paymentMethod;
    user.shippingAddress = shippingAddress || user.shippingAddress;

    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating user details' });
  }
};
