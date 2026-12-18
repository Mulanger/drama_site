import { getRepository } from "@/lib/data";
import { isSupabaseSource } from "@/lib/data/source-mode";
import { groupStoriesByCreator, type StoryCreator } from "@/lib/stories";

/** Creators with clips. Live Supabase hides test rows; fixtures keep them. */
export async function getStoryCreators(): Promise<StoryCreator[]> {
  const repository = getRepository();
  const [clips, entities, pills] = await Promise.all([
    repository.getClips(),
    repository.getEntities(),
    repository.getDramaPills(),
  ]);
  return groupStoriesByCreator({
    clips,
    entities,
    pills,
    excludeTestData: isSupabaseSource(),
  });
}
