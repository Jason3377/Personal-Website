For keeping features to implement. 
Delete the item only when implemented! Only delete the bullet point! Add bullet points if needed.

### UI elements (highest prio)
Add UI elements:
- A button to add things to inventory (+ icon and "add") without going into Edit mode
- A button to choose a spell, and a button to delete a spell (trash can icon) without going into Edit mode.

### Level Up behavior (medium prio)
Auto assign new skill/trait/uses etc.

### Currency Tab (medium prio)
List of all currencies, like money, focus points, number of hit dice etc. Customized items/subclasses can add to this list.

### Customization (high prio)
Don't delete the following text in this section.

Custom subclass. When choosing a class and subclass in edit mode, have an option to create a custom subclass. It should contain a text (md) description. It must be able to assign effects on specific levels. Have a adding list (just like the "changes to your numbers" UI of adding many changes) of levels. On each specified level, it should be able to: 
- Modify all numbers, (dis-)advantage, resistance, spell slots etc., just like custom feat
- Add custom text in md format. 
- Add a construct (can be dice or points) with title. Make sure to make this dynamic during levelling, so e.g. level 10 dice becomes d10 and level 11 gives 4 dice.
- Add an ability which uses other currencies (e.g. focus points). Implement even if other currencies don't exist yet. 
- Add a limited number of use item (like second wind) with reset rules.
- Add an action/reaction/bonus action, with description, optional damage/healing/effect.
- Create a list with a title, each list item is md format. Having created the list, the ability to select a number of entries from the list later. 

When this is done, add a Feat & Subclass tab, displaying all feats and subclass features. In this tab, if there is a level which has implemented a list and says can select it, you should be able to select the number of entries from list as indicated in level table.