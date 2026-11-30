//
//  tuning.m
//

#import "tuning.h"


@implementation tuning
@synthesize name;
@synthesize notes;
@synthesize description;

-(tuning*) init: (NSString*) inName andDescription: (NSString*) inDescription andNotes: (NSArray*) inNotes {
	[super init];
	name = inName;
	notes = inNotes;
	description = inDescription;
	return self;
}

@end
