//
//  chord.m
//

#import "chord.h"


@implementation chord
@synthesize name;
@synthesize notes;
@synthesize description;

-(chord*) init: (NSString*) inName andDescription: (NSString*) inDescription andNotes: (NSArray*) inNotes {
	[super init];
	name = inName;
	notes = inNotes;
	description = inDescription;
	return self;
}


@end
