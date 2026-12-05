export const formatMessageTime = (date) => {
  if (!date) return '';

  const messageDate = new Date(date);
  const now = new Date();

  const isToday = messageDate.toDateString() === now.toDateString();

  const isYesterday =
    new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 1,
    ).toDateString() === messageDate.toDateString();

  if (isToday) {
    return messageDate.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  if (isYesterday) return 'Yesterday';

  return messageDate.toLocaleDateString('en-IN');
};
