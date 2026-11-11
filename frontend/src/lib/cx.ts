// Joins class names, skipping falsy ones: cx('a', isActive && 'b')
export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ')
