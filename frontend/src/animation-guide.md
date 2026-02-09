# How to Use Framer Motion

Framer Motion is already installed in this project! (v10.16.16)

## Quick Start

1. **Import** the `motion` component:
   ```javascript
   import { motion } from 'framer-motion';
   ```

2. **Replace** standard HTML tags with `motion` tags:
   - `div` -> `motion.div`
   - `span` -> `motion.span`
   - `h1` -> `motion.h1`

3. **Animate** using props:
   ```javascript
   <motion.div
     initial={{ opacity: 0, scale: 0.5 }}
     animate={{ opacity: 1, scale: 1 }}
     transition={{ duration: 0.5 }}
   >
     Animated Content
   </motion.div>
   ```

## Common Animations

### Fade In
```javascript
<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
```

### Slide Up
```javascript
<motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} />
```

### Hover Effect
```javascript
<motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
  Click Me
</motion.button>
```
