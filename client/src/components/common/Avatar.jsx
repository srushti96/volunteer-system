import { getInitials, getAvatarColor } from '../../utils/helpers';

const Avatar = ({ name = '', size = 32 }) => {
  const { bg, text } = getAvatarColor(name);
  return (
    <div
      aria-label={name}
      style={{
        width: size, height: size, borderRadius: '50%',
        background: bg, color: text,
        fontSize: size * 0.375, fontWeight: 600,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, userSelect: 'none',
      }}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
