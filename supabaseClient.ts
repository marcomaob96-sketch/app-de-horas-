
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jadsqjnbhousreajfhdj.supabase.co';
const supabaseKey = 'sb_publishable_44gKAfUraAI3y1Lkq5m0zQ_gGbwj0sH';

export const supabase = createClient(supabaseUrl, supabaseKey);
