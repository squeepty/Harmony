//
//  Strum.h
//

#import "Strum.h"
#import "chord.h"
#import "key.h"
#import "SoundEffect.h"
#import "musicModel.h"

@interface Strum : NSObject {
	musicModel *music;

}
-(Strum*) init;

-(void) play: (chord*) inChord andKey: (int) inKey;

@end
