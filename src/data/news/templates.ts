import type { NewsTemplate } from '../../types';

/**
 * Template-driven news copy (spec section 9.1). Arrival templates have
 * several variants so 250+ city arrivals don't read identically; event
 * templates are matched 1:1 against a specific event's
 * `descriptionTemplate` key, since most events fire only once or a
 * handful of times and don't need the same variety.
 */
export const newsTemplates: NewsTemplate[] = [
  // Arrival — picked with a cooldown so the same line doesn't repeat too often.
  { id: 'arrival-1', triggerType: 'arrival', template: 'Santa Guinea Pig has touched down in {city}, {country}. Local hay reserves are on high alert.', variables: ['city', 'country'] },
  { id: 'arrival-2', triggerType: 'arrival', template: 'Breaking: a suspicious quantity of carrots has been unloaded near {city}.', variables: ['city'] },
  { id: 'arrival-3', triggerType: 'arrival', template: 'Reindeer Flight Control confirms the sleigh has arrived safely in {city}, {country}.', variables: ['city', 'country'] },
  { id: 'arrival-4', triggerType: 'arrival', template: 'Residents of {city} report hearing tiny jingling bells and, inexplicably, the crunch of lettuce.', variables: ['city'] },
  { id: 'arrival-5', triggerType: 'arrival', template: 'Santa Guinea Pig has left {previousCity} behind and is now making deliveries across {country}.', variables: ['previousCity', 'country'] },
  { id: 'arrival-6', triggerType: 'arrival', template: 'A brief squeak was heard over {city} moments ago. Experts believe it was a greeting.', variables: ['city'] },
  { id: 'arrival-7', triggerType: 'arrival', template: 'Next stop confirmed: {nextCity}. But first, presents for everyone in {city}.', variables: ['city', 'nextCity'] },
  { id: 'arrival-8', triggerType: 'arrival', template: 'All hooves remain inside the sleigh as it completes another smooth landing in {city}.', variables: ['city'] },

  // Events — one template per descriptionTemplate key.
  { id: 'event-departure', triggerType: 'event', template: "Wheels up! Santa Guinea Pig has departed the North Pole workshop, sleigh fully loaded with hay and presents.", variables: [] },
  { id: 'event-halfway', triggerType: 'milestone', template: 'Halfway there! {presentsDelivered} presents delivered so far, and the reindeer insist they still have snacks left.', variables: ['presentsDelivered'] },
  { id: 'event-final-delivery', triggerType: 'event', template: 'Final delivery run underway — last stop before the long flight home.', variables: [] },
  { id: 'event-journey-complete', triggerType: 'event', template: 'Santa Guinea Pig is home! {presentsDelivered} presents delivered and not a single carrot left on board.', variables: ['presentsDelivered'] },
  { id: 'event-snack-break', triggerType: 'event', template: '{characterName} has called an unscheduled snack break over {city}. Negotiations are ongoing.', variables: ['characterName', 'city'] },
  { id: 'event-comic-incident-cold', triggerType: 'event', template: '{characterName} briefly mistook the frost on his whiskers for a very fancy new accessory over {city}.', variables: ['characterName', 'city'] },
  { id: 'event-comic-incident-traffic', triggerType: 'event', template: 'Minor sleigh traffic reported over {city} — several pigeons were unimpressed.', variables: ['city'] },
  { id: 'event-comic-incident-hemisphere', triggerType: 'event', template: '{characterName} briefly panicked about flying "upside down" over {city}, before being reminded how hemispheres work.', variables: ['characterName', 'city'] },
  { id: 'event-city-milestone', triggerType: 'milestone', template: '{eventTitle} The sleigh rolls on.', variables: ['eventTitle'] },
  { id: 'event-country-milestone', triggerType: 'milestone', template: '{eventTitle} The passport (a small, hay-scented notebook) is getting full.', variables: ['eventTitle'] },
  { id: 'event-present-milestone', triggerType: 'milestone', template: '{eventTitle} Reindeer morale remains high, mostly because of the snacks.', variables: ['eventTitle'] },
];
