# Setup Storage Bucket for Avatars

Pour que l'upload d'avatars fonctionne, tu dois créer un bucket Supabase:

## Étapes:

1. **Aller dans Supabase Dashboard**
   - Va sur https://app.supabase.com/
   - Sélectionne ton projet

2. **Créer le bucket**
   - Clique sur **Storage** dans le menu gauche
   - Clique sur **Create a new bucket**
   - Remplis les champs:
     - **Name**: `bot-avatars`
     - **Public bucket**: ✅ **OUI** (coché)
     - Clique **Create bucket**

3. **Configurer les permissions**
   - Sélectionne le bucket `bot-avatars`
   - Clique sur **Policies** (ou **RLS**)
   - Crée une policy pour allow public reads:
     ```
     CREATE POLICY "Allow public read" ON storage.objects FOR SELECT USING (bucket_id = 'bot-avatars');
     ```
   - Crée une policy pour allow authenticated uploads:
     ```
     CREATE POLICY "Allow authenticated upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'bot-avatars' AND auth.role() = 'authenticated');
     ```
   - Crée une policy pour allow delete:
     ```
     CREATE POLICY "Allow user delete" ON storage.objects FOR DELETE USING (bucket_id = 'bot-avatars' AND auth.uid()::text = owner);
     ```

Ou dans le dashboard:
   - Clique sur **bucket_id = 'bot-avatars'** dans la list des policies
   - Choisis:
     - **Operation**: SELECT (pour read)
     - **Target roles**: public
     - Clique **Create policy**

## Vérification

Une fois créé, tu devrais pouvoir:
1. Se connecter sur l'app
2. Créer/éditer un chatbot
3. Uploader une image pour l'avatar
4. La sauvegarder avec succès

Si tu as une erreur 403 ou 413, c'est une permission issue - revérrifie les RLS policies!
