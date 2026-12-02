import { describe, expect, it } from 'vitest';
import { comprehensiveMedicalSeeds } from './comprehensiveMedicalPresets';
import { comprehensiveSocialSeeds } from './comprehensiveSocialPresets';
import { createMedicalProfessionPresets, createSocialProfessionPresets } from './professionPresetFactory';

describe('profession preset factory', () => {
  it('keeps generated identities and themes stable when seed order changes', () => {
    const medical = createMedicalProfessionPresets(comprehensiveMedicalSeeds);
    const reorderedMedical = createMedicalProfessionPresets([...comprehensiveMedicalSeeds].reverse());
    expect(reorderedMedical).toEqual([...medical].reverse());

    const social = createSocialProfessionPresets(comprehensiveSocialSeeds);
    const reorderedSocial = createSocialProfessionPresets([...comprehensiveSocialSeeds].reverse());
    expect(reorderedSocial).toEqual([...social].reverse());
  });
});
