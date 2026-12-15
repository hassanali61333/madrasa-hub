// Browser ke local time ke mutabiq aaj ki tareekh aur mahina
export const today = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const thisMonth = () => today().slice(0, 7);

export const money = (n) => "Rs " + (Number(n) || 0).toLocaleString("en-PK");
