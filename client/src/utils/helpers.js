export const formatCurrency = (amount, currency = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatMonthYear = (monthStr) => {
  const [year, month] = monthStr.split('-');
  return new Date(year, month - 1).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
  });
};

export const getStatusColor = (status) => {
  const map = {
    active: 'badge-green',
    canceled: 'badge-red',
    past_due: 'badge-yellow',
    trialing: 'badge-blue',
    incomplete: 'badge-yellow',
    paid: 'badge-green',
    failed: 'badge-red',
    pending: 'badge-yellow',
    refunded: 'badge-gray',
  };
  return map[status] || 'badge-gray';
};

export const getRoleBadge = (role) => {
  const map = {
    admin: 'badge-red',
    manager: 'badge-blue',
    user: 'badge-gray',
  };
  return map[role] || 'badge-gray';
};

export const truncate = (str, len = 30) =>
  str?.length > len ? str.substring(0, len) + '...' : str;
