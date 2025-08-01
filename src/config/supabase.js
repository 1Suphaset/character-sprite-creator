import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database tables structure
export const TABLES = {
  CHARACTERS: 'characters',
  ANIMATIONS: 'animations',
  SPRITES: 'sprites'
}

// Storage buckets
export const BUCKETS = {
  SPRITE_SHEETS: 'sprite-sheets',
  CHARACTER_IMAGES: 'character-images'
}

// Helper functions for database operations
export const dbHelpers = {
  // Save character data
  async saveCharacter(characterData) {
    const { data, error } = await supabase
      .from(TABLES.CHARACTERS)
      .insert([characterData])
      .select()
    
    if (error) throw error
    return data[0]
  },

  // Get all characters
  async getCharacters() {
    const { data, error } = await supabase
      .from(TABLES.CHARACTERS)
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  // Get character by ID
  async getCharacter(id) {
    const { data, error } = await supabase
      .from(TABLES.CHARACTERS)
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  // Update character
  async updateCharacter(id, updates) {
    const { data, error } = await supabase
      .from(TABLES.CHARACTERS)
      .update(updates)
      .eq('id', id)
      .select()
    
    if (error) throw error
    return data[0]
  },

  // Delete character
  async deleteCharacter(id) {
    const { error } = await supabase
      .from(TABLES.CHARACTERS)
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  // Upload sprite sheet
  async uploadSpriteSheet(file, characterId) {
    const fileName = `sprite-sheet-${characterId}-${Date.now()}.png`
    
    const { data, error } = await supabase.storage
      .from(BUCKETS.SPRITE_SHEETS)
      .upload(fileName, file)
    
    if (error) throw error
    
    // Get public URL
    const { data: urlData } = supabase.storage
      .from(BUCKETS.SPRITE_SHEETS)
      .getPublicUrl(fileName)
    
    return urlData.publicUrl
  },

  // Delete sprite sheet
  async deleteSpriteSheet(fileName) {
    const { error } = await supabase.storage
      .from(BUCKETS.SPRITE_SHEETS)
      .remove([fileName])
    
    if (error) throw error
  }
} 