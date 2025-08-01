import { v2 as cloudinary } from 'cloudinary'

// Cloudinary configuration
cloudinary.config({
  cloud_name: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'your-cloud-name',
  api_key: import.meta.env.VITE_CLOUDINARY_API_KEY || 'your-api-key',
  api_secret: import.meta.env.VITE_CLOUDINARY_API_SECRET || 'your-api-secret'
})

// Helper functions for Cloudinary operations
export const cloudinaryHelpers = {
  // Upload image to Cloudinary
  async uploadImage(file, options = {}) {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'soul-knight-sprites')
    
    // Add additional options
    Object.keys(options).forEach(key => {
      formData.append(key, options[key])
    })

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudinary.config().cloud_name}/image/upload`,
        {
          method: 'POST',
          body: formData
        }
      )
      
      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error.message)
      }
      
      return data
    } catch (error) {
      console.error('Cloudinary upload error:', error)
      throw error
    }
  },

  // Generate sprite sheet from individual frames
  async generateSpriteSheet(frames, options = {}) {
    const {
      width = 64,
      height = 64,
      columns = 4,
      rows = 4,
      format = 'png',
      quality = 'auto'
    } = options

    // Create a canvas to combine frames
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    
    canvas.width = width * columns
    canvas.height = height * rows
    
    // Fill with transparent background
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    
    // Draw each frame
    frames.forEach((frame, index) => {
      const col = index % columns
      const row = Math.floor(index / columns)
      const x = col * width
      const y = row * height
      
      // Draw frame data (assuming frame is a canvas or image)
      if (frame.canvas) {
        ctx.drawImage(frame.canvas, x, y, width, height)
      }
    })
    
    // Convert canvas to blob
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob)
      }, `image/${format}`, quality === 'auto' ? 0.9 : quality)
    })
  },

  // Optimize image for web
  async optimizeImage(publicId, options = {}) {
    const {
      width,
      height,
      crop = 'scale',
      quality = 'auto',
      format = 'auto'
    } = options

    const transformations = []
    
    if (width || height) {
      transformations.push(`c_${crop}`)
      if (width) transformations.push(`w_${width}`)
      if (height) transformations.push(`h_${height}`)
    }
    
    if (quality !== 'auto') {
      transformations.push(`q_${quality}`)
    }
    
    if (format !== 'auto') {
      transformations.push(`f_${format}`)
    }

    const transformationString = transformations.join(',')
    
    return cloudinary.url(publicId, {
      transformation: transformationString ? [{ transformation: transformationString }] : []
    })
  },

  // Create animated GIF from frames
  async createAnimatedGIF(frames, options = {}) {
    const {
      delay = 100,
      loop = true,
      width = 64,
      height = 64
    } = options

    // This would require server-side processing
    // For now, we'll return a placeholder
    console.log('Animated GIF creation would require server-side processing')
    return null
  },

  // Delete image from Cloudinary
  async deleteImage(publicId) {
    try {
      const response = await fetch('/api/cloudinary/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ publicId })
      })
      
      const data = await response.json()
      
      if (data.error) {
        throw new Error(data.error)
      }
      
      return data
    } catch (error) {
      console.error('Cloudinary delete error:', error)
      throw error
    }
  },

  // Get image info
  async getImageInfo(publicId) {
    try {
      const response = await fetch(
        `https://res.cloudinary.com/${cloudinary.config().cloud_name}/image/list/${publicId}.json`
      )
      
      const data = await response.json()
      return data
    } catch (error) {
      console.error('Cloudinary info error:', error)
      throw error
    }
  }
}

// Preset configurations for different sprite types
export const SPRITE_PRESETS = {
  CHARACTER: {
    width: 64,
    height: 64,
    quality: 'auto',
    format: 'png'
  },
  WEAPON: {
    width: 32,
    height: 32,
    quality: 'auto',
    format: 'png'
  },
  EFFECT: {
    width: 48,
    height: 48,
    quality: 'auto',
    format: 'png'
  },
  SPRITE_SHEET: {
    width: 256,
    height: 256,
    quality: 'auto',
    format: 'png'
  }
} 