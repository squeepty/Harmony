//
//  scale.m
//

#import "scale.h"


@implementation scale
@synthesize name;
@synthesize description;
@synthesize notes;

-(scale*) init: (NSString*) inName andDescription: (NSString*) inDescription andNotes: (NSArray*) inNotes {
	[super init];
	name = inName;
	notes = inNotes;
	description = inDescription;
	return self;
}

@end
