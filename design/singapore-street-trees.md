# Singapore street and park trees

At walking and cycling height, the deep shade inside a tropical crown should read differently from its sunlit margin. The trunk should meet the grass or disappear into its planting pit. A tree should hold its silhouette while the player approaches.

## Reference views

- At the Bandstand, the golden Samanea ring contrasts with the darker forest behind. The aerial photograph establishes the planting pattern and colour contrast. [Singapore Botanic Gardens, Heritage Trees and Landscapes](https://sbg.nparks.gov.sg/attractions/heritage-trees-and-landscapes/)
- At Upper Bukit Timah Road, domed foliage forms an umbrella above massive forks. At Holland Road a sparser crown reveals the branch structure, dark bark and epiphytes. [NParks, Upper Bukit Timah](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2007-160/), [NParks, Holland Road](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2003-109/)
- Mount Emily Park shows the transition from bright foliage to darker wood and the way a mature tree settles into a bank next to a path. [NParks, Yellow Flame at Mount Emily Park](https://heritagetrees.nparks.gov.sg/heritagetrees/ht-2019-306/)
- The Orchard Road pedestrian photo shows deeper mids in the street crowns, low mixed planting between the paving and the street, and a narrow visible stem at pavement level. [URA, Orchard Road corridor, photo by NParks](https://www.ura.gov.sg/land-planning/master-plan/master-plan-2025/regional-plans/central-area/diversifying-lifestyle-and-retail-belts/)

## Rendering

Singapore street and park trees reuse the existing authored swaying meshes and canopy atlas. The tree material filters leaf alpha consistently in the beauty and shadow passes. It grades lower and upper foliage separately, with weaker separation in overcast light. The airy silhouette still comes from the crown cards, gaps and branches.

The near mesh and middle mesh use complementary pixel coverage over a seven-metre band. The band extends inward from the old close cutoff, so the extra overlap instances use the cheaper middle mesh. The middle mesh and baked distant crowns use a second seven-metre band just inside the existing atlas distance. The shader uses the current player position every frame. The CPU adds padding for the existing movement threshold between instance rebuilds.

A cached local slope fits the lowest vertices of surveyed and park trees to their bank. Orchard's authored tree pits pull the flaring toes within the grate and down into the planting opening. Roofs and decks retain their existing elevations. Collision volumes and tree placement are unchanged. Existing material textures are shared.

## Repeat the player comparison

Use the browser and Node from [the verification controller](../.agents/skills/verify-citypatch/SKILL.md). Use `CITYPATCH_MOTION=1 npm run verify -- run streettrees` to record both routes. The verifier builds and closes its isolated production session.

Inspect clear and overcast frames at the same map entry first, then the sequences from beside the Bandstand and the Orchard Road bicycle. Enlarge the root in the saddle frame and check the distant foliage against the sky across several successive frames. Expect some visible grain during a mesh blend and some frame variation from wind, passersby and traffic. Use the full-resolution PNGs for the root and the numbered motion frames for continuity. The browser traces live under `test/output/verification/<id>/proof/streettrees/`.
